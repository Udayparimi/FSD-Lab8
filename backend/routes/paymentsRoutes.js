const express = require("express");
const router = express.Router();
const Payment = require("../models/Payments");
const Registration = require("../models/Registration");
const { sendMail } = require("../utils/mailer");
const { paymentReceiptEmail } = require("../utils/emailTemplates");

// Payments don't store an email address directly, so look one up from
// the matching registration (matched by customer name, case-insensitive).
async function resolveCustomerEmail(customerName) {
    if (!customerName) return null;
    const match = await Registration.findOne({
        name: new RegExp(`^${customerName.trim()}$`, "i"),
    }).sort({ createdAt: -1 });
    return match ? match.email : null;
}

async function emailReceiptIfPaid(payment) {
    if (!payment || payment.status !== "Paid") return;

    const email = await resolveCustomerEmail(payment.customer);
    if (!email) {
        console.warn(`⚠️  No registration email found for customer "${payment.customer}" — receipt not sent.`);
        return;
    }

    const { html, text } = paymentReceiptEmail({
        customer: payment.customer,
        room: payment.room,
        amount: payment.amount,
        paymentDate: payment.paymentDate,
        status: payment.status,
    });

    sendMail({
        to: email,
        subject: `Payment Receipt — Room ${payment.room}`,
        html,
        text,
    });
}

// GET all payments
router.get("/", async (req, res, next) => {
    try {
        const payments = await Payment.find().sort({ paymentDate: -1 });
        res.json(payments);
    } catch (err) {
        next(err);
    }
});

// GET single payment by id
router.get("/:id", async (req, res, next) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({ message: "Payment not found" });
        }
        res.json(payment);
    } catch (err) {
        next(err);
    }
});

// POST payment
router.post("/", async (req, res, next) => {
    try {
        const payment = new Payment(req.body);
        const savedPayment = await payment.save();
        res.status(201).json(savedPayment);

        // Fire-and-forget, best-effort — never blocks/fails the response.
        emailReceiptIfPaid(savedPayment);
    } catch (err) {
        next(err);
    }
});

// PUT payment
router.put("/:id", async (req, res, next) => {
    try {
        const updatedPayment = await Payment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedPayment) {
            return res.status(404).json({ message: "Payment not found" });
        }

        res.json(updatedPayment);

        // Fire-and-forget, best-effort — never blocks/fails the response.
        emailReceiptIfPaid(updatedPayment);
    } catch (err) {
        next(err);
    }
});

// POST /:id/send-receipt — manually (re)send the receipt email
router.post("/:id/send-receipt", async (req, res, next) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({ message: "Payment not found" });
        }

        const email = await resolveCustomerEmail(payment.customer);
        if (!email) {
            return res.status(404).json({
                message: `No registration email found for customer "${payment.customer}"`,
            });
        }

        const { html, text } = paymentReceiptEmail({
            customer: payment.customer,
            room: payment.room,
            amount: payment.amount,
            paymentDate: payment.paymentDate,
            status: payment.status,
        });

        const result = await sendMail({
            to: email,
            subject: `Payment Receipt — Room ${payment.room}`,
            html,
            text,
        });

        res.json({ message: result.skipped ? "Email skipped" : "Email sent", ...result });
    } catch (err) {
        next(err);
    }
});

// DELETE payment
router.delete("/:id", async (req, res, next) => {
    try {
        const deletedPayment = await Payment.findByIdAndDelete(req.params.id);

        if (!deletedPayment) {
            return res.status(404).json({ message: "Payment not found" });
        }

        res.json({ message: "Payment deleted successfully" });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
