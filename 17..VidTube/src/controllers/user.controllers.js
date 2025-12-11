import { APIError } from "../utils/apiError.js";
import { APIResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { uploadImageOnCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new APIError(404, "user not found on this ID");
    }

    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    if (!accessToken || !refreshToken) {
      throw new APIError(
        500,
        "something went wrong while generating refresh and access token"
      );
    }

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { refreshToken, accessToken };
  } catch (error) {
    throw new APIError(
      500,
      "something went wrong while generating refresh and access token",
      error
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { username, fullname, password, email } = req.body;

  if ([username, fullname, password, email].some((field) => field === "")) {
    throw new APIError(400, "all fields are required");
  }

  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (existedUser) {
    throw new APIError(400, "User allready exists");
  }

  const avatarLocalPath = req.files?.avatar[0]?.path;
  const coverImageLocalPath = req.files?.coverImage[0]?.path;

  let avatar;
  try {
    avatar = await uploadImageOnCloudinary(avatarLocalPath);
  } catch (error) {
    console.log("avatar not uploaded successfully", error);
  }

  if (!avatar) {
    throw new APIError(404, "avatar not found");
  }

  let coverImage;
  try {
    coverImage = await uploadImageOnCloudinary(coverImageLocalPath);
  } catch (error) {
    console.log("coverImage not uploaded successfully", error);
  }

  const user = await User.create({
    username,
    fullname,
    email,
    password,
    coverImage: coverImage?.url,
    avatar: avatar?.url,
  });

  if (!user) {
    throw new APIError(500, "someting went wrong while registering user");
  }

  return res
    .status(201)
    .json(new APIResponse(200, user, "user registered successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new APIError(400, "email and password is required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new APIError(404, "user not found");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new APIError(400, "incorrect Password");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  if (!accessToken || !refreshToken) {
    throw new APIError(500, "Error! getting access and refresh token");
  }

  const logedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!logedInUser) {
    throw new APIError(500, "Error! user not loged in ");
  }

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, options)
    .cookie("accessToken", accessToken, options)
    .json(
      new APIResponse(
        200,
        { logedInUser, accessToken, refreshToken },
        "user loged in successfully"
      )
    );
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const { userRefreshToken } = req.body;

  if (!userRefreshToken) {
    throw new APIError(400, "invalid refresh token");
  }

  const userPayload = jwt.verify(
    userRefreshToken,
    process.env.REFRESH_TOKEN_SECRET
  );

  if (!userPayload) {
    throw new APIError(400, "Error! verifying the token");
  }

  const user = await User.findById(userPayload._id);

  if (!user) {
    throw new APIError(404, "user not found");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  if (!accessToken || !refreshToken) {
    throw new APIError(
      500,
      "something went wrong while generating access and refresh token"
    );
  }

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new APIResponse(
        200,
        { accessToken, refreshToken },
        "refresh access token successfully"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(
    req.user._id,
    {
      $set: {
        refreshToken: null,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .clearCookie("refreshToken")
    .clearCookie("accessToken")
    .json(new APIResponse(200, null, "user log out successfully"));
});

const updateUserPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password) {
    throw new APIError(400, "password is required");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        password,
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new APIResponse(200, user, "user password updated successfully"));
});

const getUserDetails = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new APIResponse(200, req.user, "fetched user details successfully"));
});

const updateUserDetails = asyncHandler(async (req, res) => {
  const { fullname, email } = req.body;

  if (!fullname || !email) {
    throw new APIError(400, "fullname and email is required");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        fullname,
        email,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new APIResponse(200, user, "user details updated successfully"));
});

const getAllUsers = asyncHandler(async (req, res) => {
  const allUsers = await User.find({});

  if (!allUsers) {
    throw new APIError(500, "something went wrong while fetching all users");
  }

  return res
    .status(200)
    .json(new APIResponse(200, allUsers, "users fetched successfully"));
});

const updateUserAvatar = asyncHandler(async (req, res) => {
  const avatarLocalPath = req.file.path;
  if (!avatarLocalPath) {
    throw new APIError(400, "avatar is required");
  }

  let avatar;
  try {
    avatar = uploadImageOnCloudinary(avatarLocalPath);
  } catch (error) {
    console.log("something went wrong while updating avatar ", error);
  }

  if (!avatar) {
    throw new APIError(400, "avatar not found during updating");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        avatar: avatar.url,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new APIResponse(200, user, "user avatar is updated successfully"));
});

const updateUserCoverImage = asyncHandler(async (req, res) => {
  const coverImageLocalPath = req.file.path;

  if (!coverImageLocalPath) {
    throw new APIError(400, "coverimage is required");
  }

  let coverImage;
  try {
    coverImage = uploadImageOnCloudinary(coverImageLocalPath);
  } catch (error) {
    console.log("coverImage not uploded during updating");
  }

  if (!coverImage) {
    throw new APIError(400, "coverImage not found during updating");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        coverImage: coverImage.url,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new APIResponse(200, user, "coverImage updated  successfully"));
});

const getUserChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username) {
    throw new APIError(400, "username is required");
  }

  const channel = await User.aggregate([
    {
      $match: {
        username: username,
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        subscribersCount: {
          $size: "$subscribers",
        },
        subscribedToCount: {
          $size: "subscribedTo",
        },
        isSubscribed: {
          $cond: {
            if: {
              $in: [
                mongoose.Types.ObjectId(req.user._id),
                "$subscribers.subscriber",
              ],
            },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        username: 1,
        avatar: 1,
        coverImage: 1,
        email: 1,
        subscribersCount: 1,
        subscribedToCount: 1,
        isSubscribed: 1,
      },
    },
  ]);

  if (!channel) {
    throw new APIError(404, "channel not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, channel, "user channle profile details"));
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "ownerInfo",
              pipeline: [
                {
                  $project: {
                    username: 1,
                    avatar: 1,
                    coverImage: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$ownerInfo",
              },
            },
          },
        ],
      },
    },
  ]);

  if (!user.length) {
    throw new APIError(400, "something went wrong while getting watch history");
  }

  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        user[0]?.watchHistory,
        "watchHistory get successfully"
      )
    );
});

export {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  updateUserPassword,
  getUserDetails,
  updateUserDetails,
  getAllUsers,
  updateUserCoverImage,
  updateUserAvatar,
  getUserChannelProfile,
};
