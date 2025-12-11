import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import { Comment } from "../models/comment.models.js";
import { Video } from "../models/video.models.js";
import { Like } from "../models/like.models.js";
import { Tweet } from "../models/tweet.models.js";
import mongoose from "mongoose";

const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "video id is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new APIError(404, "video not found");
  }

  const existedLike = await Like.find({
    likedBy: req.user._id,
    video: videoId,
  });
  if (existedLike) {
    await existedLike.deleteOne();
    return res.status(200).json(new APIError(200, "unliked video"));
  }

  const like = await Like.create({
    video: videoId,
    likedBy: req.user._id,
  });

  if (!like) {
    throw new APIError(500, "something went while liking video");
  }

  return res.status(200).json(new APIResponse(200, like, "video liked"));
});

const toggleCommenLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!commentId) {
    throw new APIError(400, "comment id is required");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new APIError(404, "comment not found");
  }

  const existedLike = await Like.find({
    likedBy: req.user._id,
    video: commentId,
  });
  if (existedLike) {
    await existedLike.deleteOne();
    return res.status(200).json(new APIError(200, "unliked comment"));
  }

  const like = await Like.create({
    comment: commentId,
    likedBy: req.user._id,
  });

  if (!like) {
    throw new APIError(500, "something went while liking comment");
  }

  return res.status(200).json(new APIResponse(200, like, "comment liked"));
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!tweetId) {
    throw new APIError(400, "tweet id is required");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new APIError(404, "tweet not found");
  }

  const existedLike = await Like.find({
    likedBy: req.user._id,
    video: tweetId,
  });
  if (existedLike) {
    await existedLike.deleteOne();
    return res.status(200).json(new APIError(200, "unliked tweet"));
  }

  const like = await Like.create({
    tweet: tweetId,
    likedBy: req.user._id,
  });

  if (!like) {
    throw new APIError(500, "something went while liking tweet");
  }

  return res.status(200).json(new APIResponse(200, like, "tweet liked"));
});

const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  if (!userId) {
    throw new APIError(400, "You are unauthorized");
  }

  const videos = Like.aggregate([
    {
      $match: {
        likedBy: new mongoose.Types.ObjectId(userId),
        video: { $ne: null },
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "videosInfo",
      },
    },
    {
      $unwind: "$videosInfo",
    },
    {
      $replaceRoot: {
        newRoot: "$videosInfo",
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
  ]);

  return res
    .status(200)
    .json(new APIResponse(200, video, "videos fetched successfully"));
});

export { toggleVideoLike, toggleCommenLike, toggleTweetLike, getLikedVideos };
