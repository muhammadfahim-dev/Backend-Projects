import express from "express";
import {
  createNewPlaylist,
  addVideoToPlaylist,
  getPlaylistById,
  updatePlaylist,
  deletePlaylist,
} from "../controllers/playlist.controllers.js";

const router = express.Router();

router.route("/new-playlist").post(createNewPlaylist);
router
  .route("/addVideo-toPlaylist/:playlistId/video/:videoId")
  .get(addVideoToPlaylist);
router.route("/get-playlist/:playlistId").get(getPlaylistById);
router.route("/update-playlist/:playlistId").put(updatePlaylist);
router.route("/delete-playlist/:playlistId").delete(updatePlaylist);

export default router;
