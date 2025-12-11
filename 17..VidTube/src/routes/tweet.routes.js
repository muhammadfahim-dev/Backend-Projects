import express from "express";
import {
  createTweet,
  getUserTweet,
  updateTweet,
  deleteTweet,
} from "../controllers/tweet.controllers.js";
import { checkUserAuthorization } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.route("/create-tweet").post(createTweet);
router.route("/user-tweets").get(checkUserAuthorization, getUserTweet);
router.route("/update-tweet/:tweetId").put(updateTweet);
router.route("/delete-tweet/:tweetId").delete(deleteTweet);

export default router;
