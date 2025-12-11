import express from "express";
import {
  getSubscribedChannles,
  getUserChannelSubscribers,
  toggleSubscription,
} from "../controllers/subscription.controllers.js";

const router = new express.Router();

router.route("/toggle-subscription/:channelId").get(toggleSubscription);
router.route("/channel-subscibers/:userId").get(getUserChannelSubscribers);
router.route("/subscribed-channels/:userId").get(getSubscribedChannles);

export default router;
