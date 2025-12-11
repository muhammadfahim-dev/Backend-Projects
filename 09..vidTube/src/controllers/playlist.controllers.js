import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import { Playlist } from "../models/playlist.models.js";
import mongoose from "mongoose";
import { Video } from "../models/video.models.js";

const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    throw new APIError(400, "name is required");
  }

  const playlist = await Playlist.create({
    name,
    description,
    videos: [],
    owner: req.user._id,
  });

  if (!playlist) {
    throw new APIError(500, "something went wrong while creating playlist");
  }

  return res
    .status(201)
    .json(new APIResponse(201, playlist, "playlist created successfylly"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!playlistId || !videoId) {
    throw new APIError(400, "playlist id and video id is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new APIError(404, "playlist not found");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new APIError(404, "video not found");
  }

  if (playlist.videos.includes(videoId)) {
    throw new APIError(400, "video already existed");
  }

  //   if(!playlist.owner.toString() === req.user_id){
  //     throw new APIError(400, "owner only add video to playlist")
  //   }

  playlist.videos.push(videoId);
  await playlist.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        playlist.videos,
        "video add successfully to playlist"
      )
    );
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!playlistId) {
    throw new APIError(400, "playlist Id is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new APIError(404, "playlist not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, playlist, "playlist fetched successfully"));
});

const getUserPlayList = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    throw new APIError(400, "user id is required");
  }

  const userPlayList = await Playlist.findOne({ owner: userId });

  if (!userPlayList) {
    throw new APIError(404, "user playlist not found");
  }

  return res
    .status(200)
    .json(
      new APIResponse(200, userPlayList, "user playlist fetched successfully")
    );
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!playlistId || !videoId) {
    throw new APIError(400, "playlist and video id is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlistId) {
    throw new APIError(404, "palylist not found");
  }

  const videoIndex = playlist.videos.indexOf(videoId);

  if (videoIndex === -1) {
    throw new APIError(404, "video not found");
  }

  playlist.videos.splice(videoIndex, 1);
  await playlist.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new APIResponse(200, {}, "video delted sucessfully"));
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!playlistId) {
    throw new APIError(400, "playlist id is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new APIError(404, "playlist not found");
  }

  if (!playlist.owner.toString() === req.user._id) {
    throw new APIError(400, "You are unauthorized to delete this playlist");
  }

  await Playlist.findByIdAndDelete(playlistId);

  return res.status(200).json(new APIResponse(200, {}, "playlist deleted"));
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;

  if (!playlistId || !name || !description) {
    throw new APIError(400, "all fields are required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new APIError(404, "playlist not found");
  }

  if (!playlist.owner.toString() === req.user_id) {
    throw new APIError(400, "You are unauthorized to update this playlist");
  }

  const updatedPlaylist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $set: {
        name,
        description,
      },
    },
    {
      new: true,
    }
  );

  return res
    .status(200)
    .json(
      new APIResponse(200, updatedPlaylist, "playlist updated successfully")
    );
});

export {
  createPlaylist,
  addVideoToPlaylist,
  getPlaylistById,
  getUserPlayList,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};
