// Centralized error handler.
// Routes call next(err) instead of writing res.status(...).json(...) themselves.
function errorHandler(err, req, res, next) {
    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid ID format" });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({ message: err.message });
    }

    console.error(err);
    res.status(500).json({ message: "Server error" });
}

module.exports = errorHandler;
