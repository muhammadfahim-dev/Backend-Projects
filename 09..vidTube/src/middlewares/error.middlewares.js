import mongoose from "mongoose";
import { APIError } from "../utils/apiError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof APIError)) {
    let statusCode =
      error.statusCode || (error instanceof mongoose.Error ? 400 : 500);

    let message = error.message || "something went wrong";

    error = APIError(statusCode, message, error?.errors || [], error.stack);
  }

  let responseOjb = {
    ...error,
    message: error.message,
    ...(process.env.NODE_ENV === "production" ? null : { stack: error.stack }),
  };

  return res.status(error.statusCode || 500).json(responseOjb);
};

export { errorHandler };
