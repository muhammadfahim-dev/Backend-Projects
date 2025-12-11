import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Playlist } from "../models/playlist.model.js";
import { Video } from "../models/video.model.js";

const createNewPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || !description) {
    throw new APIError(400, "name and description is required");
  }

  const playlist = await Playlist.create({
    name,
    description,
    owner: req.user._id,
    videos: [],
  });

  if (!playlist) {
    throw new APIError(500, "someting went wrong while creating new playlis");
  }

  return res
    .status(200)
    .json(new APIResponse(200, playlist, "new playlist created successfully"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!videoId) {
    throw new APIError(400, "video is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (playlist) {
    throw new APIError(404, "playlist not found");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new APIError(404, "video not found");
  }

  if (playlist.videos.includes(videoId)) {
    throw new APIError(400, "video already exist");
  }

  playlist.videos.push(videoId);
  await playlist.save();

  return res
    .status(200)
    .json(
      new APIResponse(200, playlist, "video added to playlist successfully")
    );
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!playlistId) {
    throw new APIError(400, "playlist id is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new APIError(404, "playlist not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, playlist, "playlist fetched successfully"));
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!playlistId || !videoId) {
    throw new APIError(400, "playlist id and video id is required");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new APIError(404, "playlist not found");
  }

  if (!playlist.videos.includes(videoId)) {
    throw new APIError(404, "video not found");
  }

  const indexOf = playlist.videos.indexOf(videoId);
  playlist.videos.splice(indexOf, 1);
  await playlist.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(
      new APIResponse(200, null, "video deleted from playlist successfully")
    );
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const { playlistId } = req.params;

  if (!name || !description) {
    throw new APIError(400, "palylist name and discription is required");
  }

  const playlist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $set: {
        name,
        description,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new APIResponse(200, playlist, "playlist updated successfully"));
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!playlistId) {
    throw new APIError(400, "playlist Id is required");
  }

  await Playlist.findByIdAndDelete(playlistId);

  return res
    .status(200)
    .json(new APIResponse(200, null, "playlist deleted successfully"));
});

export {
  createNewPlaylist,
  getPlaylistById,
  removeVideoFromPlaylist,
  addVideoToPlaylist,
  updatePlaylist,
  deletePlaylist,
};
