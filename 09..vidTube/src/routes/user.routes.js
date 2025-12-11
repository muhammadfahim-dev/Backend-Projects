import express from "express";
import {
  registerUser,
  logedOutUser,
  loginUser,
  refreshAcessToken,
  getUserDetails,
  updateUserPassword,
  updateUserDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory,
} from "../controllers/user.controllers.js";

import { upload } from "../middlewares/multer.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";



const router = express.Router();


router.route("/register").post(
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser
);



router.route("/login").post(loginUser);
router.route("/logout").get(verifyJWT, logedOutUser);
router.route("/ref-accesstoken").post(verifyJWT, refreshAcessToken);
router.route("/user-details").get(verifyJWT, getUserDetails);
router.route("/update-password").put(verifyJWT, updateUserPassword);
router.route("/update-details").put(verifyJWT, updateUserDetails);
router
  .route("/update-avatar")
  .put(verifyJWT, upload.single("avatar"), updateUserAvatar);
router
  .route("/update-coverimage")
  .put(verifyJWT, upload.single("coverImage"), updateUserCoverImage);
router.route("/user-channel/:username").get(verifyJWT, getUserChannelProfile);
router.route("/user-watchHistory").get(verifyJWT, getWatchHistory);


export default router;
