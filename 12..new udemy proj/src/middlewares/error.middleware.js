import { APIError } from "../utils/apiError.js";
import mongoose from "mongoose";


const errorHandler = async (err, req, res, next) => {
    let error = err

    if (!(error instanceof APIError)) {
        const statusCode = error.statusCode || (error instanceof mongoose.Error ? 400 : 500)

        const message = error.message || "somethig went wrong"

        error = new APIError(statusCode, message, error.errors ? error.errors : [], error.stack)
    }

    const responseObj = {
        ...error,
        message: error.message,
        ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {})

    }

    return res.status(error.statusCode || 500).json(responseObj)
}


export default errorHandler