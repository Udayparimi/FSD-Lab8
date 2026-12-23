// =============================================================
// Nodemailer setup
// =============================================================
// Reads SMTP credentials from environment variables so nothing
// secret is hard-coded. Works with Gmail (use an App Password),
// Outlook, Mailtrap, SendGrid SMTP relay, or any standard SMTP
// provider — just fill in the .env values.
//
// If SMTP_USER / SMTP_PASS are not set, the transporter still
// gets created but sendMail() will log a warning and resolve
// without throwing, so the rest of the API keeps working even
// in environments where email hasn't been configured yet.
// =============================================================

const nodemailer = require("nodemailer");

const {
    SMTP_HOST = "smtp.gmail.com",
    SMTP_PORT = "587",
    SMTP_SECURE = "false",
    SMTP_USER,
    SMTP_PASS,
    MAIL_FROM,
} = process.env;

const isConfigured = process.env.ENABLE_EMAIL === "true" && Boolean(SMTP_USER && SMTP_PASS && process.env.TEST_MAIL_TO);

let transporter = null;

if (isConfigured) {
    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: SMTP_SECURE === "true", // true for port 465, false for 587/25
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });
} else {
    console.warn(
        "⚠️  Nodemailer: SMTP_USER / SMTP_PASS not set in .env — emails will be skipped."
    );
}

/**
 * Send an email. Never throws — logs and resolves so a failed/absent
 * email never breaks an API request that already saved data to MongoDB.
 * @param {{to: string, subject: string, html: string, text?: string}} options
 */
async function sendMail({ to, subject, html, text }) {
    if (!isConfigured) {
        return { skipped: true };
    }

    if (to !== process.env.TEST_MAIL_TO || typeof to !== "string" || !/^[^@,;<>\s]+@[^@,;<>\s]+$/.test(to)) {
        return { skipped: true };
    }

    try {
        await transporter.sendMail({
            from: MAIL_FROM || `"Hotel Payment Tracker" <${SMTP_USER}>`,
            to,
            subject,
            text: text || undefined,
            html,
        });
        return { skipped: false };
    } catch {
        return { skipped: true };
    }
}

module.exports = { sendMail, isConfigured };
