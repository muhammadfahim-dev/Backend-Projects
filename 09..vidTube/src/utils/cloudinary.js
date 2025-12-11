import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async (localFile) => {
  try {
    if (!localFile) return;
    const response = await cloudinary.uploader.upload(localFile, {
      resource_type: "auto",
    });
    fs.unlinkSync(localFile);
    return response;
  } catch (error) {
    console.log("uploadin file error on cloud", error);
    fs.unlinkSync(localFile);
    return null;
  }
};

const uploadVideoToCloudinary = async (videoLocalPath) => {
  try {
    const response = await cloudinary.uploader.upload(videoLocalPath, {
      resource_type: "video",
    });
    fs.unlinkSync(videoLocalPath);
    return response;
  } catch (error) {
    console.log("Error! video file in multer");
    return null;
  }
};

const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log("Error while Deleting Images from Cloud", error);
    return null;
  }
};

export { uploadOnCloudinary, deleteFromCloudinary, uploadVideoToCloudinary };
