import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Video } from "../models/video.model.js";
import { Like } from "../models/like.model.js";
import { Tweet } from "../models/tweet.model.js";
import mongoose from "mongoose";

const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { content } = req.body;

  if (!videoId || !content) {
    throw new APIError(400, "video and content id is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new APIError(404, "video not found");
  }

  const existedLike = await Like.findOne({ video: videoId, content });

  if (existedLike) {
    existedLike.deleteOne();
    return res.status(200).json(new APIResponse(200, null, "unlike video"));
  }

  const like = await Like.create({
    content,
    video: videoId,
  });

  if (!like) {
    throw new APIError(500, "something went wrong while liking video");
  }

  return res.status(200).json(new APIResponse(200, like, "video liked"));
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!commentId || !content) {
    throw new APIError(400, "comment and content id is required");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new APIError(404, "comment not found");
  }

  const existedLike = await Like.findOne({ comment: commentId, content });

  if (existedLike) {
    existedLike.deleteOne();
    return res.status(200).json(new APIResponse(200, null, "unlike video"));
  }

  const like = await Like.create({
    content,
    comment: commentId,
  });

  if (!like) {
    throw new APIError(500, "something went wrong while liking comment");
  }

  return res.status(200).json(new APIResponse(200, like, "comment liked"));
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { content } = req.body;

  if (!tweetId || !content) {
    throw new APIError(400, "tweet id and content  is required");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new APIError(404, "tweet not found");
  }

  const existedLike = await Like.findOne({ tweet: tweetId, content });

  if (existedLike) {
    existedLike.deleteOne();
    return res.status(200).json(new APIResponse(200, null, "unlike tweet"));
  }

  const like = await Like.create({
    content,
    tweet: tweetId,
  });

  if (!like) {
    throw new APIError(500, "something went wrong while liking tweet");
  }

  return res.status(200).json(new APIResponse(200, like, "tweet liked"));
});

const getLikedVideos = asyncHandler(async (req, res) => {
  const { userId } = req.user_id;

  if (!userId) {
    throw new APIError(400, "video id is required");
  }

  const likedVideos = await Like.aggregate([
    {
      $match: {
        likedBy: mongoose.Types.ObjectId(userId),
        video: { $ne: null },
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "videos_info",
      },
    },
    {
      $unwind: "$videos_info",
    },
    {
      $replaceRoot: {
        newRoot: "$videos_info",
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
    .json(
      new APIResponse(200, likedVideos, "liked videos fetched successfully")
    );
});

export { toggleVideoLike, toggleCommentLike, toggleTweetLike, getLikedVideos };
