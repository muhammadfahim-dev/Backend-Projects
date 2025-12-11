import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Subscription } from "../models/subscription.model.js";
import mongoose from "mongoose";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const subscriberId = req.user._id;

  if (!channelId || !subscriberId) {
    throw new APIError(400, "channel id and subscriber id is required");
  }

  if (channelId === subscriberId.toString()) {
    throw new APIError(400, "You can't subscriber your own channel");
  }

  const existedUser = await Subscription.findOne({
    channel: channelId,
    subscriber: subscriberId,
  });

  if (existedUser) {
    await existedUser.deleteOne();
    return res
      .status(200)
      .json(new APIResponse(200, null, "channel unsubscribed"));
  }

  const subscriber = await Subscription.create({
    subscriber: subscriberId,
    channel: channelId,
  });

  if (!subscriber) {
    throw new APIError(500, "something went wrong while subscribing channle");
  }

  return res
    .status(200)
    .json(new APIResponse(200, subscriber, "channel unsubscribe successfully"));
});

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    throw new APIError(400, "user id is required");
  }

  const subscribers = await Subscription.aggregate([
    {
      $match: {
        channel: mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "subscriber",
        foreignField: "_id",
        as: "subscribers_Info",
      },
    },
    {
      $unwind: "$subscribers_Info",
    },
    {
      $project: {
        username: "$subscribers_Info.username",
        email: "$subscribers_Info.email",
        _id: "$subscribers_Info._id",
        avatar: "$subscribers_Info.avatar",
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        subscribers,
        "user channel subscribers fetched successfully"
      )
    );
});

const getSubscribedChannles = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    throw new APIError(400, "user id is required");
  }

  const subscribeChannels = await Subscription.aggregate([
    {
      $match: {
        subscriber: mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "subscribed_channels",
      },
    },
    {
      $unwind: "$subscribed_channels",
    },
    {
      $project: {
        channelName: "$subscribed_channels.username",
        channelId: "$subscribed_channels._id",
        avatar: "$subscribed_channels.avatar",
        email: "$subscribed_channels.email",
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        subscribeChannels,
        "subscribe channels fetched successfully"
      )
    );
});

export {
  toggleSubscription,
  getUserChannelSubscribers,
  getSubscribedChannles,
};
