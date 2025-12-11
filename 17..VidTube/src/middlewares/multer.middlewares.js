import multer from "multer";
import path from "path";
import { APIError } from "../utils/apiError.js";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp");
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()} - ${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  const imageExtenstions = [".jpg", ".jpeg", ".png", ".gif", ".webp"];
  const videoExtenstions = [".mp4", ".mov", ".avi", ".mkv", ".webm"];

  const ext = path.extname(file.originalname).toLowerCase();

  if (imageExtenstions.includes(ext) || videoExtenstions.includes(ext)) {
    cb(null, true);
  } else {
    cb(null, new APIError(400, "only image and video files are allowed"));
  }
};

export const upload = multer({ storage, fileFilter });
