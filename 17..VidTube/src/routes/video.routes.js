import express from "express";
import { checkUserAuthorization } from "../middlewares/auth.middlewares.js";
import {
  addNewVideo,
  getAllVideos,
  deleteVideoById,
  getVideoById,
  togglePublicStatus,
  updateVideoDetails,
} from "../controllers/video.controllers.js";

const router = express.Router();

router.route("/newVideo").post(addNewVideo);
router.route("/get-allVideos").post(getAllVideos);
router.route("/delete-video/:videoId").delete(deleteVideoById);
router.route("/get-video/:videoId").get(getVideoById);
router.route("/update-video/:videoId").put(updateVideoDetails);
router.route("/toggle-publish/:videoId").put(togglePublicStatus);

export default router;
