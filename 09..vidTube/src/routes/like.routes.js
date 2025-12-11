import express from "express";
import {
  getLikedVideos,
  toggleCommenLike,
  toggleTweetLike,
  toggleVideoLike,
} from "../controllers/like.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.route("/toggle-videoLike/:videoId").get(verifyJWT, toggleVideoLike);
router.route("/toggle-commentLike/:commentId").get(verifyJWT, toggleCommenLike);
router.route("/toggle-tweetLike/:tweetId").get(verifyJWT, toggleTweetLike);
router.route("/get-likedVideos").get(verifyJWT, getLikedVideos);

export default router;
