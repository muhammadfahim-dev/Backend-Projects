import express from "express";
import {
  getSubscribedChannels,
  getUserChannelSubscribers,
  toggleSubscription,
} from "../controllers/subscription.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router
  .route("/toggle-subscription/:channelId")
  .get(verifyJWT, toggleSubscription);

router.route("/channel-subscibers/:channelId").get(getUserChannelSubscribers);
router.route("/user-channels/:subscriberId").get(getSubscribedChannels)
export default router;
