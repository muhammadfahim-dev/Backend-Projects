import { APIError } from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"
import jwt from "jsonwebtoken"


const verifyUser = asyncHandler(async (req, res, next) => {

    const token = req.headers["authorization"].replace("Bearer ", "")

    if (!token) {
        throw new APIError(401, "unauthorized request")
    }
    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)


        if (!decodedToken) {
            throw new APIError(400, "invalid access token")
        }

        const user = await User.findById(decodedToken._id)

        if (!user) {
            throw new APIError(404, "user not found")
        }

        req.user = user

        next()
    } catch (error) {
        throw new APIError(401, error.message || "unauthorized access token")
    }
})


export { verifyUser }