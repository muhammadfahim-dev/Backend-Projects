import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";
import mongoose from "mongoose";

const createComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const { videoId } = req.params;

  if (!content || !videoId) {
    throw new APIError(400, "conetnt is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new APIError(404, "video not found");
  }

  const comment = await Comment.create({
    content,
    video: videoId,
    owner: req.user._id,
  });

  if (!comment) {
    throw new APIError(500, "somethin went wrong while creating comment");
  }

  return res
    .status(200)
    .json(new APIResponse(200, comment, "comment created successfully"));
});

const getVideocomments = asyncHandler(async (req, res) => {
  const { limit = 10, page = 1 } = req.query;
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "video id is required");
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const videoComments = await Video.aggregate([
    {
      $match: {
        video: mongoose.Types.ObjectId(videoId),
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
      $skip: skip,
    },
    {
      $limit: limit,
    },
    {
      $project: {
        content: 1,
        _id: 1,
        "$ownerInfo.username": 1,
        "$ownerInfo.avatar": 1,
        "ownerInfo._id": 1,
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new APIResponse(200, videoComments, "video comments fetched successfully")
    );
});

const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!content || !commentId) {
    throw new APIError(400, "content and comment id is required");
  }

  const updatedComment = await Comment.findByIdAndUpdate(
    commentId,
    {
      $set: {
        content,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new APIResponse(200, updateComment, "comment updated successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!commentId) {
    throw new APIError(400, "comment id is required");
  }

  await Comment.findByIdAndDelete(commentId);

  return res
    .status(200)
    .json(new APIResponse(200, null, "comment deleted successfully"));
});

export { createComment, getVideocomments, updateComment, deleteComment };
