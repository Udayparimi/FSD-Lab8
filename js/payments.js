// =============================
// Hotel Payment Tracker
// Complete CRUD against MongoDB via REST API
// =============================
const API_URL = "/api/payments";
// Modal Elements
const modal = document.getElementById("paymentModal");
const openModal = document.getElementById("openModal");
const closeModal = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");

// Form Elements
const customer = document.getElementById("customer");
const room = document.getElementById("room");
const amount = document.getElementById("amount");
const paymentDate = document.getElementById("paymentDate");
const status = document.getElementById("status");
const saveBtn = document.getElementById("saveDraft");

// Table
const paymentTable = document.getElementById("paymentTable");

// Search and Filter
const searchInput = document.querySelector('input[placeholder="Search Customer..."]');

// Store all payments
let payments = [];
let editingId = null;

// =============================
// Helper Functions
// =============================

// FIX: escape user-supplied text before it goes into innerHTML, to close
// the XSS hole where a customer name like <img src=x onerror=...> would
// have executed as HTML.
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function updateSummaryCards() { displayPayments(); }

async function fetchPayments() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected data");
        payments = data;

        displayPayments(payments);
        updateSummaryCards();
    } catch (err) {
        console.error(err);
        paymentTable.innerHTML = '<tr><td colspan="4" role="alert">Payments unavailable. Check the API and reload.</td></tr>';
    }
}

async function savePayments() {
    await fetchPayments();
    document.dispatchEvent(new CustomEvent("paymentsUpdated"));
}

// =============================
// Open Modal
// =============================

openModal.addEventListener("click", () => {
    editingId = null;
    customer.value = "";
    room.value = "";
    amount.value = "";
    paymentDate.value = new Date().toISOString().split('T')[0];
    status.value = "Paid";
    saveBtn.textContent = "Add Payment";
    document.getElementById("modalTitle").textContent = "Add Payment";
    modal.classList.remove("hidden");
});

// =============================
// Close Modal
// =============================

function hideModal() {
    modal.classList.add("hidden");
    editingId = null;
}

closeModal.addEventListener("click", hideModal);
cancelBtn.addEventListener("click", hideModal);

// =============================
// Display Payments
// =============================

// FIX: previously rebuilt paymentTable.innerHTML on every single loop
// iteration (O(n^2) reflow) and inserted raw, unescaped user text.
// Now builds an array of rows and writes innerHTML once, with escaping.
let activeStatus = "All";
function displayPayments() {

    const term = (searchInput?.value || "").trim().toLowerCase();
    const displayList = payments.filter(p => (activeStatus === "All" || p.status === activeStatus)
        && [p.customer, p.room].some(v => String(v).toLowerCase().includes(term))
        && (!document.querySelector("#paidOn").value ||
            String(p.paymentDate).slice(0,10) === document.querySelector("#paidOn").value));
    sortVisible(displayList);

    if (displayList.length === 0) {
        paymentTable.innerHTML = `
            <tr>
                <td colspan="4" class="text-center p-8 text-gray-400">
                    No matching payments. Check filters or add a payment.
                </td>
            </tr>
        `;
        return;
    }

    const rows = displayList.map(payment => {
        const statusColor = payment.status === "Paid" ? "bg-green-600" : "bg-yellow-600";
        const dateForInput = payment.paymentDate ? String(payment.paymentDate).split('T')[0] : "";
        return `
            <tr class="border-t border-[#403327]">
                <td class="p-5">${escapeHtml(payment.customer)}</td>
                <td class="p-5">${escapeHtml(payment.room)}</td>
                <td class="p-5">₹${parseFloat(payment.amount).toLocaleString('en-IN')}</td>
                <td class="p-5">
                    <div class="flex items-center gap-3">
                        <span class="${statusColor} px-4 py-1 rounded-full">
                            ${escapeHtml(payment.status)}
                        </span>
                        <button class="text-[#C8A96A] hover:text-white text-sm" onclick="editPayment('${payment._id}')">
                            <i class="fa-solid fa-pen-to-square mr-1"></i>Edit
                        </button>
                        <button class="text-red-400 hover:text-red-300 text-sm" onclick="deletePayment('${payment._id}')">
                            <i class="fa-solid fa-trash mr-1"></i>Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    paymentTable.innerHTML = rows.join('');
}

// =============================
// Edit Payment
// =============================

function editPayment(id) {

    const payment = payments.find(p => String(p._id) === String(id));

    if (!payment) {
        alert("Payment not found!");
        return;
    }

    editingId = payment._id;

    customer.value = payment.customer;
    room.value = payment.room;
    amount.value = payment.amount;
    paymentDate.value = payment.paymentDate ? String(payment.paymentDate).split('T')[0] : "";
    status.value = payment.status;

    document.getElementById("modalTitle").textContent = "Edit Payment";
    saveBtn.textContent = "Update Payment";

    modal.classList.remove("hidden");
}

// =============================
// Delete Payment
// =============================

async function deletePayment(id) {

    if (!confirm("Are you sure you want to delete this payment?")) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete payment");
        }

        await fetchPayments();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}
// =============================
// Search Payments
// =============================

function searchPayments() { displayPayments(); }

// =============================
// Filter by Status
// =============================

function filterByStatus(selectedStatus) { activeStatus = selectedStatus; displayPayments(); }

// =============================
// Add or Update Payment
// =============================

saveBtn.addEventListener("click", async () => {
    if (
        customer.value === "" ||
        room.value === "" ||
        !Number.isFinite(Number(amount.value)) || Number(amount.value) <= 0 ||
        paymentDate.value === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    if (parseFloat(amount.value) < 0) {
        alert("Amount cannot be negative.");
        return;
    }

    // FIX: disable the button while the request is in flight so a fast
    // double-click can't fire two POST/PUT requests and create duplicates.
    saveBtn.disabled = true;

    try {
        const payload = {
            customer: customer.value,
            room: room.value,
            amount: amount.value,
            paymentDate: paymentDate.value,
            status: status.value
        };

        let response;
        if (editingId) {
            response = await fetch(`${API_URL}/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.message || "Failed to save payment");
        }

        await savePayments();

        customer.value = "";
        room.value = "";
        amount.value = "";
        paymentDate.value = new Date().toISOString().split('T')[0];
        status.value = "Paid";
        editingId = null;
        saveBtn.textContent = "Add Payment";
        document.getElementById("modalTitle").textContent = "Add Payment";

        hideModal();
    } catch (error) {
        console.error(error);
        alert(error.message);
    } finally {
        saveBtn.disabled = false;
    }
});

// =============================
// Search Event Listener
// =============================

if (searchInput) {
    searchInput.addEventListener("input", searchPayments);
}

// =============================
// Close Modal on Outside Click
// =============================

window.addEventListener("click", (e) => {
    if (e.target === modal) {
        hideModal();
    }
});

// =============================
// Load Payments
// =============================

fetchPayments();


window.editPayment = editPayment;
window.deletePayment = deletePayment;
window.filterByStatus = filterByStatus;

function sortVisible(list) {
    const order = document.querySelector("#sortBy").value;
    if (order === "guest") list.sort((a,b) => String(a.customer).localeCompare(String(b.customer)));
    else if (order === "amount") list.sort((a,b) => Number(b.amount) - Number(a.amount));
    else list.sort((a,b) => String(b.paymentDate || "").localeCompare(String(a.paymentDate || "")));
}
document.querySelector("#sortBy").addEventListener("change", () => displayPayments());
document.querySelector("#paidOn")?.addEventListener("change", () => displayPayments());
document.querySelector("#paymentState").addEventListener("change", event => {
    filterByStatus(event.target.value);
});
