const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

const env = require("./config/env");
const {connectDB} = require("./config/db");

const {notFound , errorHandler} = require("./middleware/errorHandler");

const healthRouter = require("./routes/health");

const app = express();

// Rate limiting security: trust headers from reverse proxies (like Nginx, Render, Heroku)
app.set("trust proxy", 1);

// Configure CORS middleware to dynamically handle allowed frontend requests
app.use(
  cors({
    origin: true, // reflect request origin – allows everything while keeping credentials working
    credentials: true,
  })
);

// Body parsing middlewares with payload size limits (prevents large payload attacks)
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Parse cookie headers to populate req.cookies
app.use(cookieParser());

// Request logging middleware: only logs network traffic in development mode
if (!env.isProd) app.use(morgan("dev"));

// Base health check API route registration
app.use("/api/health", healthRouter);

// Fallback middlewares: handles undefined paths and formats global errors
app.use(notFound);
app.use(errorHandler);

/**
 * Initializes infrastructure connections and starts up the web server
 */
async function start() {
  try {
    // Wait for a stable database connection before spinning up the HTTP listener
    await connectDB();
    
    app.listen(env.port, () => {
      console.log(`Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1); // Force terminate application pool on boot failure
  }
}


process.on("unhandledRejection",(reason)=>{
    console.error("unhandledRejection:", reason);
});

start();

module.exports = app;