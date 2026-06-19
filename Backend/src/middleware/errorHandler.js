const env =  require("../config/env");
const ApiError = require("../utils/ApiError");
const apiError =  require("../utils/ApiError")


// this runs were no route matches the incoming request
function notFound(req,res,next){
    next(ApiError.notFound(`Route ${res.method} ${req.originalUrl} not found`));
}
 
/**
 * Global Express Error Handling Middleware
 * Express recognizes this as an error handler because it has exactly 4 arguments (err, req, res, next).
 * Any error passed to next() in your routes will end up here.
 */

function errorHandler(err, req, res, _next) {
  // Set default values
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details;

  // Handle Mongoose Validation Error (missing fields, etc.)
  if (err.name === "ValidationError" && err.errors) {
    status = 400;
    details = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, v.message])
    );
    message = "Validation failed";
    
  // Handle Mongoose Cast Error (invalid MongoDB ID formats)
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    
  // Handle MongoDB Duplicate Key Error (e.g., non-unique email)
  } else if (err.code === 11000) {
    status = 409;
    message = "Duplicate key";
    details = err.keyValue;
    
  // Handle Zod Schema Validation Errors
  } else if (err.name === "ZodError") {
    status = 400;
    message = "Validation failed";
    details = err.issues;
  }

  // Log critical server errors (500+) to terminal
  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  // Send structured error response (hide stack trace in production)
  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {}),
      ...(env.isProd ? {} : { stack: err.stack }),
    },
  });
}

module.exports = {notFound ,errorHandler};

