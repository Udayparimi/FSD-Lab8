// ================================
// Hotel Staff Management
// Customer Registration — now backed by MongoDB via /api/registrations
// ================================

const API_URL = "http://localhost:5000/api/registrations";

// Elements
const registerBtn = document.getElementById("registerBtn");
const table = document.getElementById("customerTable");
const formTitle = document.getElementById("formTitle");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const checkinInput = document.getElementById("checkin");
const roomInput = document.getElementById("room");
const fileInput = document.getElementById("file");
const addressInput = document.getElementById("address");

let customers = [];
let editingId = null;

// -------------------------------
// Generate Customer ID / PIN (display-only, kept from the original UX)
// -------------------------------

const generateCustomerId = () => {
    return "CUS" + Math.floor(1000 + Math.random() * 9000);
};

const generatePin = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// -------------------------------
// Fetch + Display Customers (now from the API, not localStorage)
// -------------------------------

async function fetchCustomers() {
    try {
        const response = await fetch(API_URL);
        customers = await response.json();
        displayCustomers();
    } catch (err) {
        console.error(err);
        alert("Unable to connect to API");
    }
}

const displayCustomers = () => {

    table.innerHTML = "";

    if (customers.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center p-8 text-gray-400">
                    No customers registered yet.
                </td>
            </tr>
        `;
        return;
    }

    const rows = customers.map((customer, index) => {
        const checkinDate = customer.checkin ? String(customer.checkin).split('T')[0] : "";
        return `
            <tr class="border-t border-[#403327] text-center">
                <td class="px-6 py-4">${escapeHtml(customer.customerCode)}</td>
                <td class="px-6 py-4">${escapeHtml(customer.name)}</td>
                <td class="px-6 py-4">${escapeHtml(customer.room)}</td>
                <td class="px-6 py-4">${checkinDate}</td>
                <td class="px-6 py-4">
                    <span id="pin-${index}">••••••</span>
                    <button
                        onclick="toggleCustomerPin(${index})"
                        aria-label="Show or hide temporary PIN"
                        class="ml-3 text-[#C8A96A] hover:text-yellow-300 transition">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center justify-center gap-3">
                        <button class="text-[#C8A96A] hover:text-white text-sm" onclick="editCustomer('${customer._id}')">
                            <i class="fa-solid fa-pen-to-square mr-1"></i>Edit
                        </button>
                        <button class="text-red-400 hover:text-red-300 text-sm" onclick="deleteCustomer('${customer._id}')">
                            <i class="fa-solid fa-trash mr-1"></i>Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    table.innerHTML = rows.join('');
};

const toggleCustomerPin = (index) => {
    const span = document.getElementById(`pin-${index}`);
    if (!span) return;

    if (span.innerText === "••••••") {
        span.innerText = customers[index].pin;
    } else {
        span.innerText = "••••••";
    }
};

// -------------------------------
// Edit Customer
// -------------------------------

function editCustomer(id) {
    const customer = customers.find(c => String(c._id) === String(id));
    if (!customer) {
        alert("Customer not found!");
        return;
    }

    editingId = customer._id;

    nameInput.value = customer.name;
    emailInput.value = customer.email;
    phoneInput.value = customer.phone;
    checkinInput.value = customer.checkin ? String(customer.checkin).split('T')[0] : "";
    roomInput.value = customer.room;
    addressInput.value = customer.address;

    document.querySelectorAll('input[name="gender"]').forEach(r => {
        r.checked = (r.value === customer.gender);
    });

    formTitle.textContent = "Edit Customer";
    registerBtn.textContent = "Update Customer";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// -------------------------------
// Delete Customer
// -------------------------------

async function deleteCustomer(id) {
    if (!confirm("Are you sure you want to delete this customer?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete customer");
        }

        await fetchCustomers();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// -------------------------------
// Register / Update Customer
// -------------------------------

const registerCustomer = async () => {

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const checkin = checkinInput.value;
    const room = roomInput.value;
    const address = addressInput.value.trim();

    const gender = document.querySelector('input[name="gender"]:checked');

    // -------------------------------
    // Validation
    // -------------------------------

    if (name === "") {
        alert("Enter Customer Name");
        return;
    }

    if (!email.includes("@")) {
        alert("Enter Valid Email");
        return;
    }

    if (phone.length !== 10) {
        alert("Enter Valid Mobile Number");
        return;
    }

    if (checkin === "") {
        alert("Select Check-in Date");
        return;
    }

    if (gender == null) {
        alert("Select Gender");
        return;
    }

    if (room === "") {
        alert("Select Room Type");
        return;
    }

    if (!editingId && fileInput.files.length === 0) {
        alert("Upload Government ID");
        return;
    }

    if (address === "") {
        alert("Enter Address");
        return;
    }

    registerBtn.disabled = true;

    try {
        const payload = {
            name,
            email,
            phone,
            checkin,
            gender: gender.value,
            room,
            address
        };

        // File contents aren't uploaded (no multer/file storage on the
        // backend) — only the filename is recorded, same as the original.
        if (fileInput.files.length > 0) {
            payload.file = fileInput.files[0].name;
        }

        let response;
        if (editingId) {
            response = await fetch(`${API_URL}/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            payload.customerCode = generateCustomerId();
            payload.pin = generatePin();

            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.message || "Failed to save customer");
        }

        await fetchCustomers();

        // Reset form
        nameInput.value = "";
        emailInput.value = "";
        phoneInput.value = "";
        checkinInput.value = "";
        roomInput.value = "";
        addressInput.value = "";
        fileInput.value = "";
        document.querySelectorAll('input[name="gender"]').forEach(r => r.checked = false);

        editingId = null;
        formTitle.textContent = "Customer Registration";
        registerBtn.textContent = "Register Customer";

        alert("Customer saved successfully!");
    } catch (error) {
        console.error(error);
        alert(error.message);
    } finally {
        registerBtn.disabled = false;
    }
};

// -------------------------------
// Button Event
// -------------------------------

registerBtn.addEventListener("click", registerCustomer);

// -------------------------------
// Initial Load
// -------------------------------

fetchCustomers();

window.toggleCustomerPin = toggleCustomerPin;
window.editCustomer = editCustomer;
window.deleteCustomer = deleteCustomer;
