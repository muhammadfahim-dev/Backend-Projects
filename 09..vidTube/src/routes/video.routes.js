import express from "express";
import { upload } from "../middlewares/multer.middlewares.js";
import {
  addNewVideo,
  DeleteVideoById,
  getAllVideos,
  getVideoById,
  togglePublishStatus,
  updateVideoDetails,
} from "../controllers/video.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.route("/new-video").post(
  verifyJWT,
  upload.fields([
    {
      name: "videoFile",
      maxCount: 1,
    },
    {
      name: "thumbnail",
      maxCount: 1,
    },
  ]),
  addNewVideo
);

router.route("/all-videos").get(getAllVideos);
router.route("/get-video/:videoId").get(getVideoById);
router.route("/delete-video/:videoId").delete(DeleteVideoById);
router
  .route("/update-video")
  .put(upload.single("thumbnail"), updateVideoDetails);

router.route("/toggle-publish/:videoId").get(togglePublishStatus)

export default router;
