const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// Health check endpoint to monitor server and database status
router.get("/", (req, res) => {
  // Map index numbers from mongoose.connection.readyState to human-readable strings
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  
  res.json({
    status: "ok",
    // Tracks how many seconds the Node.js process has been running
    uptime: process.uptime(),
    // Looks up the connection state string based on Mongoose's numeric readyState (0-3)
    db: states[mongoose.connection.readyState] || "unknown",
    // Current server time in ISO 8601 format
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;