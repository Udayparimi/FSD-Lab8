const express = require("express");
const router = express.Router();
const Registration = require("../models/Registration");
const { sendMail } = require("../utils/mailer");
const { registrationEmail } = require("../utils/emailTemplates");

// GET all registrations
router.get("/", async (req, res, next) => {
    try {
        const registrations = await Registration.find().sort({ createdAt: -1 });
        res.json(registrations);
    } catch (err) {
        next(err);
    }
});

// GET single registration by id
router.get("/:id", async (req, res, next) => {
    try {
        const registration = await Registration.findById(req.params.id);
        if (!registration) {
            return res.status(404).json({ message: "Registration not found" });
        }
        res.json(registration);
    } catch (err) {
        next(err);
    }
});

// POST registration
router.post("/", async (req, res, next) => {
    try {
        const registration = new Registration(req.body);
        const saved = await registration.save();
        res.status(201).json(saved);

        // Fire-and-forget: email is best-effort and must never delay or
        // fail the API response, since the record is already saved.
        const { html, text } = registrationEmail({
            name: saved.name,
            customerCode: saved.customerCode,
            pin: saved.pin,
            room: saved.room,
            checkin: saved.checkin ? new Date(saved.checkin).toLocaleDateString("en-IN") : "",
        });
        sendMail({
            to: saved.email,
            subject: `Welcome, ${saved.name} — Registration Confirmed`,
            html,
            text,
        });
    } catch (err) {
        next(err);
    }
});

// POST /:id/resend-welcome — manually re-send the welcome email
router.post("/:id/resend-welcome", async (req, res, next) => {
    try {
        const registration = await Registration.findById(req.params.id);
        if (!registration) {
            return res.status(404).json({ message: "Registration not found" });
        }

        const { html, text } = registrationEmail({
            name: registration.name,
            customerCode: registration.customerCode,
            pin: registration.pin,
            room: registration.room,
            checkin: registration.checkin
                ? new Date(registration.checkin).toLocaleDateString("en-IN")
                : "",
        });
        const result = await sendMail({
            to: registration.email,
            subject: `Welcome, ${registration.name} — Registration Confirmed`,
            html,
            text,
        });

        res.json({ message: result.skipped ? "Email skipped" : "Email sent", ...result });
    } catch (err) {
        next(err);
    }
});

// PUT registration
router.put("/:id", async (req, res, next) => {
    try {
        const updated = await Registration.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Registration not found" });
        }

        res.json(updated);
    } catch (err) {
        next(err);
    }
});

// DELETE registration
router.delete("/:id", async (req, res, next) => {
    try {
        const deleted = await Registration.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "Registration not found" });
        }

        res.json({ message: "Registration deleted successfully" });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
