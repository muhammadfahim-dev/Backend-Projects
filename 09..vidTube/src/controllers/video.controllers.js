import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
  uploadVideoToCloudinary,
} from "../utils/cloudinary.js";
import { Video } from "../models/video.models.js";
import mongoose from "mongoose";

const addNewVideo = asyncHandler(async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      throw new APIError(400, "tittle and description required");
    }

    const localVideoPath = req.files?.videoFile[0].path;
    const localThumbnailPath = req.files?.thumbnail[0].path;

    if (!localThumbnailPath || !localVideoPath) {
      throw new APIError(400, "Video and thumbanil required");
    }

    let videoFile;
    try {
      videoFile = await uploadVideoToCloudinary(localVideoPath);
    } catch (error) {
      console.log("Error! uploadin video", error);
    }

    let thumbnail;
    try {
      thumbnail = await uploadOnCloudinary(localThumbnailPath);
    } catch (error) {
      console.log("Error! uploading thumbnail");
    }

    if (!videoFile) {
      throw new APIError(500, "video not found");
    }

    const video = await Video.create({
      title,
      description,
      videoFile: videoFile.url,
      thumbnail: thumbnail.url,
      duration: videoFile.duration,
      owner: req.user?._id || null,
    });

    if (!video) {
      throw new APIError(500, "somthing went wrong while add video");
    }

    return res
      .status(201)
      .json(new APIResponse(200, video, "video add successfully"));
  } catch (error) {
    try {
      if (videoFile) {
        deleteFromCloudinary(videoFile.public_id);
      }
      if (thumbnail) {
        deleteFromCloudinary(thumbnail.public_id);
      }
    } catch (error) {
      throw new APIError(
        500,
        "someting went wrong while creating video and assests deleted"
      );
    }
  }
});

const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    query = "",
    sortBy = "createdAt",
    sortType = "asc",
    userId,
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const videos = await Video.aggregate([
    {
      $match: {
        ...(query ? { title: { $regex: query, $options: "i" } } : {}),
        ...(userId ? { owner: new mongoose.Types.ObjectId(userId) } : {}),
      },
    },
    {
      $sort: {
        [sortBy]: sortType === "asc" ? 1 : -1,
      },
    },
    {
      $skip: parseInt(skip),
    },
    {
      $limit: parseInt(limit),
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner_details",
      },
    },
    {
      $unwind: "$owner_details",
    },
    {
      $project: {
        title: 1,
        description: 1,
        thumbnail: 1,
        videoFile: 1,
        owner: "$owner_details.name",
      },
    },
  ]);

  return res
    .status(200)
    .json(new APIResponse(200, videos, "videos fetched successfully"));
});

const DeleteVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "videoId required");
  }

  await Video.findOneAndDelete(videoId);

  return res
    .status(200)
    .json(new APIResponse(200, {}, "Video deleted Successfully"));
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) {
    throw new APIError(400, "Video id is required");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new APIError(500, "something went wrong while getting video");
  }

  return res
    .status(200)
    .json(new APIResponse(200, video, "video fatched successfully"));
});

const updateVideoDetails = asyncHandler(async (req, res) => {
  const { title, description, videoId } = req.body;

  if (!title || !description || !videoId) {
    throw new APIError(400, "all fields are required");
  }

  console.log(req.file);
  const thumbnailLocalPath = req.file.path;
  if (!thumbnailLocalPath) {
    throw new APIError(400, "thumbnail is required");
  }

  let thumbnail;
  try {
    thumbnail = await uploadOnCloudinary(thumbnailLocalPath);
  } catch (error) {
    console.log("error! while updating thumbail");
  }

  const updatedVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        title,
        description,
        thumbnail: thumbnail.url,
      },
    },
    {
      new: true,
    }
  );

  if (!updatedVideo) {
    throw new APIError(500, "something went wrong while updating video");
  }

  return res
    .status(200)
    .json(new APIResponse(299, updatedVideo, "video updated successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "Video id is required");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new APIError(404, "Video not found");
  }

  video.isPublished = !video.isPublished;
  await video.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new APIResponse(200, video, "video ispublished toggle"));
});

export {
  addNewVideo,
  getAllVideos,
  DeleteVideoById,
  getVideoById,
  updateVideoDetails,
  togglePublishStatus,
};
