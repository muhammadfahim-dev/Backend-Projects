import { APIError } from "../utils/apiError.js"
import { validationResult } from "express-validator"



export const validator = (req, res, next) => {
    const errors = validationResult(req)

    if (errors.isEmpty()) {
        return next()
    }

    const extractedErrors = []
    errors.array().mp(err => extractedErrors.push(
        {
            [err.path]: err.msg
        }
    ))

    throw new APIError(422, "Recived data is not valid", extractedErrors)
}



