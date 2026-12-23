async function loadPayments() {
  const response = await fetch("/api/payments", { cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Ledger unavailable");
  return response.json();
}

// One source snapshot per render. Never treat a failed request as a zero balance.
const report = document.querySelector("#statement");
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const money = cents => currency.format(cents / 100);
function add(parent, tag, text) {
  const child = document.createElement(tag);
  if (text !== undefined) child.textContent = text;
  parent.append(child);
  return child;
}

function summarize(rows) {
  const result = { collected: 0, pending: 0, paidCount: 0 };
  for (const row of rows) {
    const amount = Math.round(Number(row.amount) * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0 || !["Paid", "Pending"].includes(row.status)) {
      throw new Error("Invalid payment");
    }
    if (row.status === "Paid") {
      result.collected += amount;
      result.paidCount++;
    } else result.pending += amount;
  }
  if (!Number.isSafeInteger(result.collected + result.pending)) throw new Error("Total out of range");
  return result;
}

function month(row) {
  const value = String(row.paymentDate || "").slice(0, 7);
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : "Undated";
}

function table(parent, caption, headers, rows) {
  const area = add(parent, "div");
  area.className = "statement-scroll";
  area.tabIndex = 0;
  area.setAttribute("role", "region");
  area.setAttribute("aria-label", caption);
  const table = add(area, "table");
  add(table, "caption", caption);
  const header = table.createTHead().insertRow();
  headers.forEach(title => { add(header, "th", title).scope = "col"; });
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
  }
}

function render(rows) {
  const { collected, pending, paidCount } = summarize(rows);
  report.replaceChildren();
  if (!rows.length) {
    add(report, "h2", "No payments recorded");
    add(report, "p", "Your first payment will populate this view.");
    add(report, "a", "Open payments →").href = "payments.html";
    return;
  }
  const cards = add(report, "dl");
  for (const [name, value] of [["Collected", money(collected)], ["Pending", money(pending)],
    ["Billed", money(collected + pending)], ["Paid records", paidCount + " of " + rows.length]]) {
    const group = add(cards, "div");
    add(group, "dt", name);
    add(group, "dd", value);
  }
  const months = [...new Set(rows.map(month))].sort().reverse();
  if (months[0] === "Undated") months.push(months.shift());
  const buckets = months.map(key => {
    const entries = rows.filter(row => month(row) === key);
    return { key, ...summarize(entries), count: entries.length };
  });
  if (report.dataset.view === "analytics") {
    add(report, "h2", "Collection progress");
    add(report, "p", "Collected as a share of billed value · INR");
    for (const bucket of buckets) {
      const total = bucket.collected + bucket.pending;
      const line = add(report, "label");
      add(line, "span", bucket.key);
      const bar = add(line, "progress");
      bar.max = total;
      bar.value = bucket.collected;
      add(line, "span", (100 * bar.value / total).toFixed(1) + "%");
    }
    const recent = [...rows].reverse().sort((a, b) =>
      String(b.paymentDate || "").localeCompare(String(a.paymentDate || ""))).slice(0, 10);
    table(report, "Recent payments", ["Date", "Customer", "Status", "Amount"],
      recent.map(row => [row.paymentDate?.slice(0, 10) || "Undated", row.customer, row.status, money(Math.round(row.amount * 100))]));
  } else {
    table(report, "Monthly balances", ["Month", "Records", "Collected", "Pending", "Billed"],
      buckets.map(b => [b.key, b.count, money(b.collected), money(b.pending), money(b.collected + b.pending)]));
    const due = rows.filter(row => row.status === "Pending").sort((a,b) => b.amount - a.amount);
    if (due.length) table(report, "Outstanding payments", ["Customer", "Room", "Amount"],
      due.map(row => [row.customer, row.room, money(Math.round(row.amount * 100))]));
    else add(report, "p", "All recorded payments are settled.");
  }
}

async function refresh() {
  report.setAttribute("aria-busy", "true");
  try {
    render(await loadPayments());
  } catch {
    report.replaceChildren();
    add(report, "p", "Payments could not be read. Check the data source and retry.").setAttribute("role", "alert");
    add(report, "button", "Try again").onclick = refresh;
  } finally {
    report.setAttribute("aria-busy", "false");
  }
}
window.addEventListener("pageshow", refresh);

