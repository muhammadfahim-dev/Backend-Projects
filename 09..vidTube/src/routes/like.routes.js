import express from "express";
import {
  getLikedVideos,
  toggleCommentLike,
  toggleTweetLike,
  toggleVideoLike,
} from "../controllers/like.controllers.js";
import { checkUserAuthorization } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.route("/video-like/:videoId").post(toggleVideoLike);
router.route("/comment-like/:commentId").post(toggleCommentLike);
router.route("/tweet-like/:tweetId").post(toggleTweetLike);
router.route("/liked-videos").get(checkUserAuthorization, getLikedVideos);

export default router;
