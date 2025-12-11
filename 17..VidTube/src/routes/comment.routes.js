import express from "express";
import {
  createComment,
  getVideocomments,
  updateComment,
  deleteComment,
} from "../controllers/comment.controllers.js";

const router = express.Router();

router.route("/new-comment").post(createComment);
router.route("/video-comment/:videoId").get(getVideocomments);
router.route("/update-comment").put(updateComment);
router.route("/delete-comment").delete(deleteComment);

export default router;
