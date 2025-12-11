import jwt from "jsonwebtoken";
import { APIError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";

const checkUserAuthorization = async (req, res, next) => {
  const userAccessToken = req.headers["authorization"].replace("Bearer ", "");

  if (!userAccessToken) {
    throw new APIError(400, "access token is required");
  }

  const userPayload = jwt.verify(
    userAccessToken,
    process.env.ACCESS_TOKEN_SECRET
  );

  if (!userPayload) {
    throw new APIError(400, "wrong access token ");
  }

  const user = await User.findById(userPayload._id).select(
    "-password -refreshToken"
  );

  if (!user) {
    throw new APIError(404, "user not found ");
  }

  req.user = user;

  next();
};

export { checkUserAuthorization };
