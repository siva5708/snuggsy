import HandleError from "../utils/handleError.js";

export default (err, _req, res, _next) => {
  let customError = {
    statusCode: err.statusCode || 500,
    message: err.message || "Internal Server Error",
  };

  // CastError (e.g. invalid ObjectId)
  if (err.name === "CastError") {
    customError.message = `Invalid ${err.path}: ${err.value}`;
    customError.statusCode = 400;
  }

  // Duplicate key error (e.g. unique fields)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    customError.message = `The ${field} "${err.keyValue[field]}" is already registered.`;
    customError.statusCode = 400;
  }

  // Validation errors
  if (err.name === "ValidationError") {
    customError.message = Object.values(err.errors).map(e => e.message).join(", ");
    customError.statusCode = 400;
  }

  return res.status(customError.statusCode).json({
    success: false,
    message: customError.message,
  });
};
