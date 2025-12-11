import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import { Subscription } from "../models/subscription.models.js";
import mongoose, { isValidObjectId } from "mongoose";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const subscriberId = req.user._id;


  if (!subscriberId || !channelId) {
    throw new APIError(400, "channel and subscriber id required");
  }

  if (!isValidObjectId(channelId)) {
    throw new APIError(400, "invalid or malformed channel id");
  }

  if (channelId === subscriberId.toString()) {
    throw new APIError(400, "you cant' subscriber Your own channel");
  }

  const existedSub = await Subscription.findOne({
    $or: [{ subsciber: subscriberId }, { channel: channelId }],
  });

  if (existedSub) {
    await existedSub.deleteOne();
    return res
      .status(200)
      .json(new APIError(200, null, "You are unsubscibed successfully"));
  }

  const newSubscriber = await Subscription.create({
    subsciber: subscriberId,
    channel: channelId,
  });

  if (!newSubscriber) {
    throw new APIError(500, "something went wrong while subscribing channel");
  }

  return res
    .status(200)
    .json(
      new APIResponse(new APIResponse(200, newSubscriber, "you subscribed sucessfully"))
    );
});

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new APIError(400, "channel id incorrect or malformed");
  }

  const subscribers = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "subsciber",
        foreignField: "_id",
        as: "subsciberInfo",
      },
    },
    {
      $unwind: "$subsciberInfo",
    },
    {
      $project: {
        subscriberId: "$subscriberInfo._id",
        username: "$subscriberInfo.username",
        email: "$subscriberIfno.email",
        avatar: "$subscriberIfno.avatar",
      },
    }
  ]);

  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        subscribers,
        "channel subscribers fetched sucessfully"
      )
    );
});

const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params

    if(!isValidObjectId(subscriberId)){
      throw new APIError(400, "Your subscriber id malformed or incorrect")
    }

    const subscribedChannels = await Subscription.aggregate([
      {
        $match : {
          subscriber : new mongoose.Types.ObjectId(subscriberId)
        }
      },
      {
        $lookup : {
          from : "users",
          localField : "channel",
          foreignField : "_id",
          as : "channelInfo"
        }
      },
      {
        $project : {
          channelId : "$channelInfo._id",
          username : "$cahnnelInfo.username",
          email : "$channelInfo.email",
          avatar : "$channelInfo.avatar"
        }
      }
    ])

    return res.status(200).json(new APIResponse(200, subscribedChannels, "List of subscribed channels retrieved"))
})

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
