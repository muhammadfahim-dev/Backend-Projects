import { APIError } from "../utils/apiError.js"
import { APIResponse } from "../utils/apiResponse.js"


const healthCheck = async (req, res) => {
    try {
        res.status(200).json(new APIResponse(200, { message: "server health is okay" }))
    } catch (error) {
        res.status(400).json(new APIError(400, "some Error ! with server health "))
    }
}


export { healthCheck }