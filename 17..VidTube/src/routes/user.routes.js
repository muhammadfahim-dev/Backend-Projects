import express from "express";
import {
  getAllUsers,
  getUserDetails,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateUserDetails,
  updateUserPassword,
} from "../controllers/user.controllers.js";
import { upload } from "../middlewares/multer.middlewares.js";
import { checkUserAuthorization } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUser
);

router.route("/login").post(loginUser);
router.route("/refresh-accessToken").post(refreshAccessToken);
router.route("/logout").get(checkUserAuthorization, logoutUser);
router.route("/update-password").put(checkUserAuthorization, updateUserPassword);
router.route("/getUser-details").get(checkUserAuthorization, getUserDetails);
router.route("/update-userDetails").put(checkUserAuthorization, updateUserDetails)
router.route("/all-users").get(getAllUsers)

export default router;
