require("dotenv").config();

const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const paymentRoutes = require("./routes/paymentsRoutes");
const registrationRoutes = require("./routes/registrationRoutes");

app.use("/api/payments", paymentRoutes);
app.use("/api/registrations", registrationRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Centralized error handler (must be last)
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hotel_payment_tracker";

console.log("Connecting to MongoDB...");

mongoose.connect(MONGO_URI)
.then(() => {
    console.log("✅ MongoDB Connected");

    app.listen(PORT, () => {
        console.log(`✅ Server running on http://localhost:${PORT}`);
    });
})
.catch((err) => {
    console.error("❌ MongoDB Error:");
    console.error(err);
});
