import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Tweet } from "../models/tweet.model.js";
import mongoose from "mongoose";

const createTweet = asyncHandler(async (req, res) => {
  const { conent } = req.body;

  if (!conent) {
    throw new APIError(400, "content is required");
  }

  const tweet = await Tweet.create({
    conent,
    owner: req.user._id,
  });

  if (!tweet) {
    throw new APIError(500, "something went wrong while creating tweet");
  }

  return res
    .status(200)
    .json(new APIResponse(200, tweet, "tweet created successfully"));
});

const getUserTweet = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    throw new APIError(400, "user id is required");
  }

  const userTweets = await Tweet.aggregate([
    {
      $match: {
        owner: mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "ownerInfo",
      },
    },
    {
      $unwind: "$ownerInfo",
    },
    {
      $limit: 10,
    },
    {
      $project: {
        conent: true,
        _id: true,
        "$ownerInfo.username": 1,
        "$ownerInfo.avatar": 1,
      },
    },
  ]);

  return res
    .status(200)
    .json(new APIResponse(200, userTweets, "user tweets fetched successfully"));
});

const updateTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const { tweetId } = req.params;

  if (!content) {
    throw new APIError(400, "content is required");
  }

  const updatedTweet = await Tweet.findByIdAndDelete(
    tweetId,
    {
      $set: {
        content,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new APIResponse(200, updateTweet, "tweet updated successfully"));
});

const deleteTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!tweetId) {
    throw new APIError(400, "tweet id is required");
  }

  await Tweet.findByIdAndDelete(tweetId);

  return res
    .status(200)
    .json(new APIResponse(200, null, "tweet is deleted successfully"));
});

export { createTweet, getUserTweet, updateTweet, deleteTweet };
