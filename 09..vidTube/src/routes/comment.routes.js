import express from "express";
import {
  createComment,
  deleteComment,
  getVideoComments,
  updateComment,
} from "../controllers/comment.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.route("/create-comment/:videoId").post(verifyJWT, createComment);
router.route("/get-comments/:videoId").get(getVideoComments);
router.route("/delete-comment/:commentId").delete(verifyJWT, deleteComment)
router.route("/update-comment/:commentId").put(verifyJWT, updateComment)

export default router;
