import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import { Comment } from "../models/comment.models.js";
import { Video } from "../models/video.models.js";
import mongoose from "mongoose";

const createComment = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { content } = req.body;

  if (!videoId || !content) {
    throw new APIError(400, "video id and content is required");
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
    throw new APIError(500, "somthing went wrong while creating comment");
  }

  return res
    .status(201)
    .json(new APIResponse(200, comment, "comment added to video"));
});

const getVideoComments = asyncHandler(async (req, res) => {
  const { limit = 10, page = 1 } = req.query;
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "video id is required");
  }

  const skip = (page - 1) * limit;

  const video = await Video.findById(videoId);
  if (!video) {
    throw new APIError(404, "video not found");
  }

  const comment = await Video.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },
    {
      $lookup: {
        from: "user",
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
        video: 1,
        _id: 1,
        "owner.username": 1,
        "ownerInfo.avatar": 1,
        "owner._id": 1,
      },
    },
  ]);

  return res
    .status(200)
    .json(new APIResponse(200, comment, "video comments fetched successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!commentId || !content) {
    throw new APIError(400, "comment Id and content is required");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new APIError(404, "comment not found");
  }

  // if (comment.owner.toString() !== req.user._id) {
  //   throw new APIError(400, "You unauthorized for this to update");
  // }

  const updatedComment = await Comment.findByIdAndUpdate(
    commentId,
    {
      $set: {
        content,
      },
    },
    {
      new: true,
    }
  );

  return res
    .status(200)
    .json(new APIResponse(200, updatedComment, "comment updated sucessfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!commentId) {
    throw new APIError(400, "comment id is required");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new APIError(404, "comment not found");
  }

  // if (comment.owner.toString() !== req.user._id) {
  //   throw new APIError(400, "You are unauthorized to delete comment");
  // }

  await comment.deleteOne();

  return res.status(200).json(200, null, "comment deleted sucessfully");
});

export { createComment, getVideoComments, updateComment, deleteComment };
