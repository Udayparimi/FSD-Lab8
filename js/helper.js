// =============================
// Helper Functions for Reports and Analytics
// =============================

const API_URL = "/api/payments";

let payments = [];

// Renamed from getPaymentsFromStorage — this hits the API, not localStorage.
async function getPayments() {
    const response = await fetch(API_URL);
    payments = await response.json();
    return payments;
}

async function calculateTotalRevenue() {
    const payments = await getPayments();
    return payments.filter(p => p.status === "Paid").reduce((sum, p) => sum + Number(p.amount || 0), 0);
}

async function calculatePaidCount() {
    const payments = await getPayments();
    return payments.filter(p => p.status === "Paid").length;
}

async function calculatePendingCount() {
    const payments = await getPayments();
    return payments.filter(p => p.status === "Pending").length;
}

async function calculateUniqueCustomers() {
    const payments = await getPayments();
    const uniqueCustomers = new Set(payments.map(p => p.customer));
    return uniqueCustomers.size;
}

// Fixed: previously grouped only by month name, so Jan 2024 and Jan 2025
// were merged together. Now keyed by "YYYY-MM" so years don't collide,
// while still returning a human-readable label per bucket.
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

async function getMonthlyRevenue() {
    const payments = await getPayments();
    const monthlyData = {};

    payments.forEach(payment => {
        try {
            if (!payment.paymentDate) return;

            const date = new Date(payment.paymentDate);
            if (isNaN(date.getTime())) return;

            const monthIndex = date.getMonth();
            const year = date.getFullYear();
            const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

            if (!monthlyData[key]) {
                monthlyData[key] = {
                    label: `${MONTH_NAMES[monthIndex]} ${year}`,
                    shortLabel: MONTH_SHORT[monthIndex],
                    year,
                    monthIndex,
                    revenue: 0,
                    paid: 0,
                    pending: 0
                };
            }

            if (payment.status === "Paid") monthlyData[key].revenue += parseFloat(payment.amount || 0);
            if (payment.status === 'Paid') {
                monthlyData[key].paid++;
            } else {
                monthlyData[key].pending++;
            }
        } catch (error) {
            console.log('Error processing payment date:', error);
        }
    });

    // Return entries sorted chronologically (oldest to newest)
    return Object.entries(monthlyData)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, data]) => data);
}

async function getRecentPayments(limit = 10) {
    const payments = await getPayments();
    return payments.slice(-limit).reverse();
}

function formatCurrency(amount) {
    const num = parseFloat(amount || 0);
    if (num >= 100000) {
        return '₹' + (num / 100000).toFixed(1) + 'L';
    }
    return '₹' + num.toLocaleString('en-IN');
}

function formatCurrencyFull(amount) {
    const num = parseFloat(amount || 0);
    return '₹' + num.toLocaleString('en-IN');
}

function calculatePaymentPercentage(paid, total) {
    if (total === 0) return 0;
    return Math.round((paid / total) * 100);
}

async function updateReportsPage() {
    try {
        const payments = await getPayments();
        const totalRevenue = await calculateTotalRevenue();
        const paidCount = await calculatePaidCount();
        const pendingCount = await calculatePendingCount();
        const uniqueCustomers = await calculateUniqueCustomers();
        const monthlyData = await getMonthlyRevenue(); // now an array, already sorted
        const totalPayments = payments.length;
        let paidPercentage = 0;
        let pendingPercentage = 0;

        if (totalPayments > 0) {
            paidPercentage = Math.round((paidCount / totalPayments) * 100);
            pendingPercentage = Math.round((pendingCount / totalPayments) * 100);
        }

        // Update summary cards
        const reportsRevenue = document.getElementById('reportsRevenue');
        if (reportsRevenue) reportsRevenue.textContent = formatCurrency(totalRevenue);

        const reportsCustomers = document.getElementById('reportsCustomers');
        if (reportsCustomers) reportsCustomers.textContent = uniqueCustomers;

        const reportsPaid = document.getElementById('reportsPaid');
        if (reportsPaid) reportsPaid.textContent = paidCount;

        const reportsPending = document.getElementById('reportsPending');
        if (reportsPending) reportsPending.textContent = pendingCount;

        // Update monthly revenue table
        const tbody = document.getElementById('reportsTableBody');
        if (tbody) {
            tbody.innerHTML = '';
            monthlyData.forEach(data => {
                if (data.revenue > 0 || data.paid > 0 || data.pending > 0) {
                    const row = document.createElement('tr');
                    row.className = 'border-t border-[#403327]';
                    row.innerHTML = `
                        <td class="p-5">${data.label}</td>
                        <td class="p-5">${formatCurrencyFull(data.revenue)}</td>
                        <td class="p-5">${data.paid}</td>
                        <td class="p-5">${data.pending}</td>
                    `;
                    tbody.appendChild(row);
                }
            });
        }

        // Update payment status progress bars
        const paidProgressReport = document.getElementById('paidProgressReport');
        const pendingProgressReport = document.getElementById('pendingProgressReport');
        const paidPercentageReport = document.getElementById('paidPercentageReport');
        const pendingPercentageReport = document.getElementById('pendingPercentageReport');

        if (paidProgressReport) paidProgressReport.style.width = `${paidPercentage}%`;
        if (pendingProgressReport) pendingProgressReport.style.width = `${pendingPercentage}%`;
        if (paidPercentageReport) paidPercentageReport.textContent = `${paidPercentage}%`;
        if (pendingPercentageReport) pendingPercentageReport.textContent = `${pendingPercentage}%`;
    } catch (error) {
        console.log('Error updating reports page:', error);
    }
}

async function updateAnalyticsPage() {
    try {
        const payments = await getPayments();
        const totalRevenue = await calculateTotalRevenue();
        const paidCount = await calculatePaidCount();
        const pendingCount = await calculatePendingCount();
        const uniqueCustomers = await calculateUniqueCustomers();
        const monthlyData = await getMonthlyRevenue(); // array, already sorted
        const recentPayments = await getRecentPayments(10);

        // Update KPI cards
        const analyticsPaid = document.getElementById('analyticsPaid');
        if (analyticsPaid) analyticsPaid.textContent = paidCount;

        const analyticsPending = document.getElementById('analyticsPending');
        if (analyticsPending) analyticsPending.textContent = pendingCount;

        const analyticsRevenue = document.getElementById('analyticsRevenue');
        if (analyticsRevenue) analyticsRevenue.textContent = formatCurrency(totalRevenue);

        const analyticsCustomers = document.getElementById('analyticsCustomers');
        if (analyticsCustomers) analyticsCustomers.textContent = uniqueCustomers;

        // Update Monthly Revenue Chart
        const monthlyRevenueChart = document.getElementById('monthlyRevenueChart');
        if (monthlyRevenueChart) {
            monthlyRevenueChart.innerHTML = '';

            const maxRevenue = Math.max(...monthlyData.map(d => d.revenue), 1);

            monthlyData.forEach(data => {
                const percentage = (data.revenue / maxRevenue) * 100;
                const heightPx = Math.max(percentage / 100 * 256, 20);

                const barDiv = document.createElement('div');
                barDiv.className = 'flex flex-col items-center gap-3';
                barDiv.innerHTML = `
                    <div class="bg-[#C8A96A] w-10 rounded" style="height: ${heightPx}px;"></div>
                    <span>${data.shortLabel}</span>
                `;
                monthlyRevenueChart.appendChild(barDiv);
            });
        }

        // Update Recent Activity
        const recentActivityContainer = document.getElementById('recentActivityContainer');
        if (recentActivityContainer) {
            recentActivityContainer.innerHTML = '';

            if (recentPayments.length === 0) {
                const emptyDiv = document.createElement('div');
                emptyDiv.textContent = 'No recent activity';
                recentActivityContainer.appendChild(emptyDiv);
            } else {
                recentPayments.forEach(payment => {
                    const statusColor = payment.status === 'Paid' ? 'text-green-400' : 'text-yellow-400';
                    const activityItem = document.createElement('div');
                    activityItem.className = 'flex justify-between border-b border-[#403327] pb-4';
                    activityItem.innerHTML = `
                        <span>Payment recorded</span>
                        <span class="${statusColor}">${formatCurrencyFull(payment.amount)}</span>
                    `;
                    recentActivityContainer.appendChild(activityItem);
                });
            }
        }
    } catch (error) {
        console.log('Error updating analytics page:', error);
    }
}

// Listen for payment updates
document.addEventListener('paymentsUpdated', () => {
    if (window.location.pathname.includes('reports')) {
        updateReportsPage();
    }
    if (window.location.pathname.includes('analytics')) {
        updateAnalyticsPage();
    }
});

// FIX: these occupancy elements only exist on analytics.html. helper.js is
// also loaded on reports.html, which was throwing "Cannot set properties
// of null" on every load. Null-checked now.
const occupiedProgress = document.getElementById("occupiedProgress");
const availableProgress = document.getElementById("availableProgress");

const occupiedPercentage = document.getElementById("occupiedPercentage");
const availablePercentage = document.getElementById("availablePercentage");

if (occupiedProgress) occupiedProgress.style.width = "0%";
if (availableProgress) availableProgress.style.width = "0%";

if (occupiedPercentage) occupiedPercentage.textContent = "0%";
if (availablePercentage) availablePercentage.textContent = "0%";
