require("dotenv").config();

const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");

const app = express();

// This lab has no multi-user authorization. Only serve it on the local machine.
app.disable("x-powered-by");
const allowedOrigins = new Set(
  [Number(process.env.PORT || 5000), 3000, 4173, 5173, 5500, 8000, 8080].flatMap(port =>
    ["localhost", "127.0.0.1"].map(host => 'http://' + host + ':' + port))
);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");
  const origin = req.get("origin");
  if (!["localhost", "127.0.0.1"].includes(req.hostname) ||
      (origin && !allowedOrigins.has(origin))) {
    return res.status(403).json({ message: "Use the local development server." });
  }
  if (["POST", "PUT", "PATCH"].includes(req.method) && !req.is("application/json")) {
    return res.status(415).json({ message: "Send a JSON request." });
  }
  next();
});
app.use(cors({ origin: [...allowedOrigins] }));
app.use(express.json({ limit: "32kb" }));
app.use((err, _req, res, _next) => {
  res.status(err.status === 413 ? 413 : 400).json({ message: "Check JSON format and request size." });
});
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    const body = req.body;
    if (!body || Array.isArray(body) || Object.keys(body).length === 0 ||
        Object.entries(body).some(([key, value]) =>
          !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key) ||
          (value !== null && typeof value === "object") ||
          (typeof value === "string" && value.length > 1024))) {
      return res.status(400).json({ message: "Invalid record fields." });
    }
    if (body.amount !== undefined && (!["string", "number"].includes(typeof body.amount) ||
        !Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0)) {
      return res.status(400).json({ message: "Enter a positive amount." });
    }
  }
  next();
});

// Serve only the public UI. Never expose the backend directory or its environment.
const path = require("node:path");
const ui = path.resolve(__dirname, "..");
for (const folder of ["css", "js", "image"]) {
    app.use("/" + folder, express.static(path.join(ui, folder), { index: false }));
}
for (const page of ["index", "registration", "payments", "analytics", "reports", "about"]) {
    app.get("/" + page + ".html", (_req, res) => res.sendFile(path.join(ui, page + ".html")));
}
for (const asset of ["ledger.css", "summary.js"]) {
    app.get("/" + asset, (_req, res) => res.sendFile(path.join(ui, asset)));
}
app.get("/", (_req, res) => res.redirect("/index.html"));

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

    app.listen(PORT, "127.0.0.1", () => {
        console.log(`✅ Server running on http://localhost:${PORT}`);
    });
})
.catch((err) => {
    console.error("❌ MongoDB Error:");
    console.error("Check the database configuration.");
});
