import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Video } from "../models/video.model.js";
import {
  uploadImageOnCloudinary,
  uploadVideoOnCloudinary,
} from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const addNewVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    throw new APIError(400, "title and description is required");
  }

  const videoLocalPath = req.files?.video[0].path;
  const thumbnailLocalPath = req.files?.thumbnail[0].path;

  let video;
  try {
    video = uploadVideoOnCloudinary(videoLocalPath);
  } catch (error) {
    console.log("video url not fond", error);
  }

  if (!video) {
    throw new APIError(400, "video url not come from cloudinary");
  }

  let thumbnail;
  try {
    thumbnail = uploadVideoOnCloudinary(thumbnailLocalPath);
  } catch (error) {
    console.log("thumbnail url not fond", error);
  }

  if (!thumbnail) {
    throw new APIError(400, "thumnail url not fetching form cloudinay");
  }

  const newVideo = await Video.create({
    title,
    description,
    videoFile: video?.url,
    thumbnail: thumbnail?.url,
    duration: video.duration,
    owner: req.user_id || null,
  });

  if (!newVideo) {
    throw new APIError(400, "somethin went wrong while creating video");
  }

  return res
    .status(201)
    .json(new APIResponse(200, newVideo, "video created successfully"));
});

const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortType = "des",
    query = "",
    userId,
  } = req.query;

  const skip = parseInt(page - 1) * parseInt(limit);

  const videos = await Video.aggregate([
    {
      $match: {
        ...(query ? { title: { $regex: query, $options: "i" } } : {}),
        ...(userId ? { owner: mongoose.Types.ObjectId(userId) } : {}),
      },
    },
    {
      $skip: skip,
    },
    {
      $sort: {
        [sortBy]: sortType === "arc" ? 1 : -1,
      },
    },
    {
      $limit: parseInt(limit),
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
      $project: {
        videoFile: 1,
        thumbnail: 1,
        title: 1,
        description: 1,
        owner: "$ownerInfo.name",
      },
    },
  ]);

  if (!videos) {
    throw new APIError(500, "something went while fetching videos");
  }

  return res
    .status(200)
    .json(new APIResponse(200, videos, "videos fetched successfully"));
});

const deleteVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "video id is required");
  }

  await Video.findByIdAndDelete(videoId);

  return res
    .status(200)
    .json(new APIResponse(200, "video deleted successfully"));
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(200, "video id is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new APIError(404, "video not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, video, "video fetched successfully"));
});

const updateVideoDetails = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description } = req.body;

  if (!title || !description) {
    throw new APIError(200, "title and description is required");
  }

  const video = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        title,
        description,
      },
    },
    { new: true }
  );

  if (!video) {
    throw new APIError(404, "video not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, video, "video details updated successfully"));
});

const togglePublicStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "video id is required");
  }

  const video = await Video.findById(videoId);

  video.isPublished = !video.isPublished;
  await video.save();

  return res
    .status(200)
    .json(new APIResponse(200, video, "video toggle publish status"));
});

export {
  addNewVideo,
  getAllVideos,
  deleteVideoById,
  getVideoById,
  updateVideoDetails,
  togglePublicStatus,
};
