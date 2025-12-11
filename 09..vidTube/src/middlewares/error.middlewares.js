import mongoose from "mongoose";
import { APIError } from "../utils/APIError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof APIError)) {
    let statusCode =
      error.statusCode ||( error instanceof mongoose.Error ? 400 : 500);
    let message = error.message || "something went wrong";
    error = new APIError(statusCode, message, error?.errors || [], error.stack);
  }

  let response = {
    ...error,
    message: error.message,
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {}),
  };

  return res.status(error.statusCode || 500).json(response);
};

export { errorHandler };
