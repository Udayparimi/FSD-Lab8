function escapeText(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// =============================================================
// HTML email templates — kept visually close to the dashboard's
// dark/gold theme (#1c1710 background, #C8A96A gold accent).
// =============================================================

function wrapper(title, bodyHtml) {
    return `
    <div style="background:#1c1710;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#f5f0e6;">
        <div style="max-width:520px;margin:0 auto;background:#26201a;border:1px solid #403327;border-radius:10px;overflow:hidden;">
            <div style="background:#403327;padding:20px 24px;">
                <h1 style="margin:0;font-size:20px;color:#C8A96A;">🏨 Hotel Payment Tracker</h1>
            </div>
            <div style="padding:24px;">
                <h2 style="margin-top:0;color:#f5f0e6;font-size:18px;">${title}</h2>
                ${bodyHtml}
            </div>
            <div style="padding:16px 24px;background:#1c1710;color:#9c9184;font-size:12px;">
                This is an automated message from Hotel Payment Tracker. Please do not reply.
            </div>
        </div>
    </div>`;
}

function registrationEmail({ name, customerCode, room, checkin }) {
    const html = wrapper(
        `Welcome, ${escapeText(name)}!`,
        `
        <p>Your registration is confirmed. Here are your details:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr><td style="padding:6px 0;color:#9c9184;">Customer ID</td><td style="padding:6px 0;font-weight:bold;">${escapeText(customerCode)}</td></tr>
            <tr><td style="padding:6px 0;color:#9c9184;">Room</td><td style="padding:6px 0;">${escapeText(room)}</td></tr>
            <tr><td style="padding:6px 0;color:#9c9184;">Check-in</td><td style="padding:6px 0;">${escapeText(checkin)}</td></tr>
        </table>
        `
    );
    const text = `Welcome, ${escapeText(name)}! Customer ID: ${escapeText(customerCode)}, Room: ${escapeText(room)}, Check-in: ${escapeText(checkin)}`;
    return { html, text };
}

function paymentReceiptEmail({ customer, room, amount, paymentDate, status }) {
    const formattedAmount = "₹" + Number(amount || 0).toLocaleString("en-IN");
    const formattedDate = paymentDate ? new Date(paymentDate).toLocaleDateString("en-IN") : "";
    const statusColor = status === "Paid" ? "#4ade80" : "#facc15";

    const html = wrapper(
        status === "Paid" ? "Payment Received" : "Payment Recorded",
        `
        <p>Hi ${escapeText(customer)}, here is your payment summary:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr><td style="padding:6px 0;color:#9c9184;">Room</td><td style="padding:6px 0;">${escapeText(room)}</td></tr>
            <tr><td style="padding:6px 0;color:#9c9184;">Amount</td><td style="padding:6px 0;font-weight:bold;">${formattedAmount}</td></tr>
            <tr><td style="padding:6px 0;color:#9c9184;">Payment Date</td><td style="padding:6px 0;">${formattedDate}</td></tr>
            <tr><td style="padding:6px 0;color:#9c9184;">Status</td><td style="padding:6px 0;font-weight:bold;color:${statusColor};">${escapeText(status)}</td></tr>
        </table>
        <p style="color:#9c9184;font-size:13px;">Thank you for staying with us.</p>
        `
    );
    const text = `Payment for ${escapeText(customer)} — Room ${escapeText(room)}, Amount ${formattedAmount}, Date ${formattedDate}, Status ${escapeText(status)}`;
    return { html, text };
}

module.exports = { registrationEmail, paymentReceiptEmail };
