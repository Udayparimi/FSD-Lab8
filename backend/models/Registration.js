const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
    {
        customerCode: {
            type: String,
            required: true
        },
        pin: {
            type: String,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        },
        checkin: {
            type: Date,
            required: true
        },
        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            required: true
        },
        room: {
            type: String,
            required: true
        },
        file: {
            type: String
        },
        address: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Registration", registrationSchema);
