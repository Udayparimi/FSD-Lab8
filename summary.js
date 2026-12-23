// Export aggregate amounts only. Never include names, rooms or payment identifiers.
(() => {
  const body = document.querySelector("table tbody");
  const download = document.querySelector("#saveSummary");
  const format = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
  const lookup = document.querySelector("#lookup");
  const state = document.querySelector("#state");
  let totals;
  function update() {
    totals = { Paid: [0, 0], Pending: [0, 0] };
    for (const row of body.rows) {
      if (row.cells.length < 4) continue;
      const values = Array.from(row.cells, cell => cell.textContent.trim());
      const index = values.findIndex(value => value.startsWith("₹"));
      if (index < 0) continue;
      const status = values[index + 1]?.split(/\s+/)[0];
      if (!Object.hasOwn(totals, status)) continue;
      if (lookup && state) {
        row.hidden = !values.join(" ").toLowerCase().includes(lookup.value.trim().toLowerCase()) ||
          (state.value !== "All" && status !== state.value);
      }
      if (row.hidden) continue;
      const amount = Number(values[index].replace(/[₹,\s]/g, ""));
      if (!Number.isFinite(amount)) continue;
      totals[status][0]++;
      totals[status][1] += Math.round(amount * 100);
    }
    const count = totals.Paid[0] + totals.Pending[0];
    download.disabled = !count;
    const ready = !body.querySelector('[role="alert"]') && !/loading/i.test(body.textContent);
    for (const [id, cents] of [["paidValue", totals.Paid[1]], ["openValue", totals.Pending[1]],
                              ["billValue", totals.Paid[1] + totals.Pending[1]]]) {
      document.getElementById(id).textContent = ready ? format.format(cents / 100) : "—";
    }
    document.querySelector("#ledgerSummary").textContent = count
      ? count + " records  ·  Collected " + format.format(totals.Paid[1] / 100) +
        "  ·  Pending " + format.format(totals.Pending[1] / 100)
      : "No matching payments";
  }
  lookup?.addEventListener("input", update);
  state?.addEventListener("change", update);
  new MutationObserver(update).observe(body, { childList: true, subtree: true });
  download.onclick = () => {
    const rows = Object.entries(totals).map(([name, [count, cents]]) =>
      [name, count, (cents / 100).toFixed(2)].join(","));
    const link = document.createElement("a");
    link.download = "payment-totals.csv";
    link.href = URL.createObjectURL(new Blob(["Status,Records,INR\r\n" + rows.join("\r\n")], { type: "text/csv" }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  update();
})();
