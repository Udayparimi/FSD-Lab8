const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        customer: {
            type: String,
            required: true
        },
        room: {
            type: String,
            required: true
        },
        amount: {
            type: Number,
            required: true,
            min: [0, "Amount cannot be negative"]
        },
        paymentDate: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ["Paid", "Pending"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
