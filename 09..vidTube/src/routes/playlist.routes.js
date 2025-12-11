import express from "express";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import {
  addVideoToPlaylist,
  createPlaylist,
  deletePlaylist,
  getPlaylistById,
  getUserPlayList,
  removeVideoFromPlaylist,
  updatePlaylist,
} from "../controllers/playlist.controllers.js";

const router = express.Router();

router.route("/create-playlist").post(verifyJWT, createPlaylist);
router.route("/playlists/:playlistId/videos/:videoId").get(addVideoToPlaylist);
router.route("/get-playlist/:playlistId").get(getPlaylistById);
router.route("/user-playlist/:userId").get(getUserPlayList);

router.route("/del-playlist/pid/:playlistId/vid/:videoId").delete(removeVideoFromPlaylist)

router.route("/update-playlist/:playlistId").put( verifyJWT , updatePlaylist)
router.route("/delete-playlist/:playlistId").delete(verifyJWT, deletePlaylist)

export default router;
