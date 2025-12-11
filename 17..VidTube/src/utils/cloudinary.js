import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config({
  path: "./.env",
});

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImageOnCloudinary = async (localPath) => {
  try {
    if (!localPath) return;

    const response = await cloudinary.uploader.upload(localPath, {
      resource_type: "auto",
    });

    fs.unlinkSync(localPath);
    return response;
  } catch (error) {
    console.log("Error! uploadin image ", error);
    return null;
  }
};

const uploadVideoOnCloudinary = async (localPath) => {
  try {
    const response = await cloudinary.uploader.upload(localPath);

    fs.unlinkSync(localPath);
    return response;
  } catch (error) {
    console.log("Error! uploading video ", error);
    return null;
  }
};

const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log("Error! images not deleted from cloudinary ", error);
    return null;
  }
};

export {
  uploadImageOnCloudinary,
  uploadVideoOnCloudinary,
  deleteFromCloudinary,
};
