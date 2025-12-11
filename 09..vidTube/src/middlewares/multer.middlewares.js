import multer from "multer";
import { APIError } from "../utils/APIError.js";


const videoStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp");
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()} - ${file.originalname}`);
  },
});


const fileFilter = (req, file, cb) => {
  if (file.fieldname  === "videoFile") {
    if (file.mimetype.startsWith === "video/.mp4") {
      cb(null, true);
    } else {
      cb(new APIError(400, "video only in .mp4 will be accepted"), false);
    }
  } else {
    if (file.mimetype.startsWith === "image/") {
      cb(null, true);
    } else {
      cb(null, false);
    }
  }
};

const upload = multer({
  storage: videoStorage,
  limits: 100 * 1024 * 1024,
});

// const upload = multer({ storage });

export { upload };
