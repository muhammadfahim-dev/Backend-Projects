import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const healthCheck = asyncHandler(async (req, res) => {
  return res.json(new APIResponse(200, "ok", "tested healtheck api"));
});

export { healthCheck };
