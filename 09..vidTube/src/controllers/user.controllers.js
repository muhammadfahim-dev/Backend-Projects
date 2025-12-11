import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js";
import { APIError } from "../utils/APIError.js";
import jwt from "jsonwebtoken";
import {
  uploadOnCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";
import mongoose from "mongoose";

const generateAcessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new APIError(404, "user does not exist");
    }

    const accessToken = user.generateAcessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new APIError(
      500,
      "something went wrong while generating refresh token or accesstoken",
      error
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullname, username, email, password } = req.body;
  console.log(req.body);
  if (
    [fullname, username, email, password].some((field) => field?.trim() === "")
  ) {
    throw new APIError(400, "all Fiedls are requid");
  }

  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (existedUser) {
    throw new APIError(400, "User already exist");
  }

  console.log(req.files);
  const avatarLocalPath = req.files?.avatar[0]?.path;
  const coverImageLocalPath = req.files?.coverImage[0]?.path;

  if (!avatarLocalPath) {
    throw new APIError(400, "avatar is missing");
  }

  // const avatar = await uploadOnCloudinary(avatar);
  // let coverImage = "";
  // if (coverImageLocalPath) {
  //   coverImage = await uploadOnCloudinary(coverImageLocalPath);
  // }

  let avatar;
  try {
    avatar = await uploadOnCloudinary(avatarLocalPath);
    console.log("avatar uploaded successfully");
  } catch (error) {
    console.log("Error! aploading avatar");
    throw new APIError(500, "failed uploading avatar");
  }

  let coverImage;
  try {
    coverImage = await uploadOnCloudinary(coverImageLocalPath);
    console.log("coverImage uploaded successfully");
  } catch (error) {
    console.log("Error! aploading coverImage");
    throw new APIError(500, "failed uploading coverImage");
  }

  try {
    const user = await User.create({
      fullname,
      username,
      password,
      email,
      avatar: avatar?.url,
      coverImage: coverImage?.url || "",
    });

    const createdUser = await User.findById(user._id).select(
      "-password -refreshToken"
    );

    if (!createdUser) {
      throw new APIError(500, "somthing went wrong while registering user");
    }

    return res
      .status(201)
      .json(new APIResponse(200, createdUser, "user registered successfully"));
  } catch (error) {
    try {
      if (avatar) {
        deleteFromCloudinary(avatar.public_id);
      }
      if (coverImage) {
        deleteFromCloudinary(coverImage.public_id);
      }
    } catch (error) {
      console.log("Error ! while deleting images", error);
      throw new APIError(
        500,
        "somthing went wrong while registering user and images were deleted successfully"
      );
    }
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    throw new APIError(404, "Email is required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new APIError(401, "Wrong credentials");
  }
  const isPasswordValid = user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new APIError(401, "Password incorrect");
  }

  const { refreshToken, accessToken } = await generateAcessAndRefreshToken(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!loggedInUser) {
    throw new APIError(500, "Error! with refresh and access Token ");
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
        { user: loggedInUser, accessToken, refreshToken },
        "User Logged In successfully"
      )
    );
});

const logedOutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: undefined,
      },
    },
    {
      new: true,
    }
  );

  return res
    .status(200)
    .clearCookie("refreshToken")
    .clearCookie("accessToken")
    .json(new APIResponse(200, {}, "user loged out successfully"));
});

const refreshAcessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new APIError(401, "refresh token required");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id);
    if (!user) {
      throw new APIError(401, "invalid refresh Token");
    }

    if (incomingRefreshToken !== user.refreshToken) {
      throw new APIError(401, "invalid refresh token");
    }

    const { refreshToken: newRefreshToken, accessToken } =
      await generateAcessAndRefreshToken(user._id);

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    };

    return res
      .status(200)
      .cookie("refreshToken", newRefreshToken, options)
      .cookie("accessToken", accessToken, options)
      .json(
        new APIResponse(
          200,
          { refreshToken: newRefreshToken, accessToken },
          "Refresh AcessToken succesfully"
        )
      );
  } catch (error) {
    throw new APIError(
      500,
      "something went wrong while refreshing access token"
    );
  }
});

const updateUserPassword = asyncHandler(async (req, res) => {
  const { currPassword, newPassword } = req.body;
  if (!currPassword) {
    throw new APIError(400, "Current Password reqired");
  }
  const user = await User.findById(req.user._id);
  const isPasswordValid = user.isPasswordCorrect(currPassword);
  if (!isPasswordValid) {
    throw new APIError(400, "Your current Password incorrect");
  }
  user.password = newPassword;
  user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new APIResponse(200, {}, "User password updated"));
});

const getUserDetails = asyncHandler(async (req, res) => {
  return res.status(200).json(new APIResponse(200, req.user, "User Details"));
});

const updateUserDetails = asyncHandler(async (req, res) => {
  const { fullname, email } = req.body;

  if (!fullname || !email) {
    throw new APIError(400, "fullName and Email is required");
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
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new APIError(200, user, "user Details updated successfully"));
});

const updateUserAvatar = asyncHandler(async (req, res) => {
  const avatarLocalPath = req.files?.avatar[0].path;
  if (!avatarLocalPath) {
    throw new APIError(400, "Avatar is required");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);
  if (!avatar) {
    throw new APIError(500, "avatar not uploaded successfully");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        avatar: avatar?.url,
      },
    },
    {
      new: true,
    }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new APIResponse(200, user, "User avatar updated"));
});

const updateUserCoverImage = asyncHandler(async (req, res) => {
  const coverImageLocalPath = req.files?.coverImage[0].path;
  if (!coverImageLocalPath) {
    throw new APIError(400, "coverImage is required");
  }

  const coverImage = await uploadOnCloudinary(coverImageLocalPath);
  if (coverImage) {
    throw new APIError(500, "coverImage not uploaded successfully");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        coverImage: coverImage?.url,
      },
    },
    {
      new: true,
    }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new APIResponse(200, user, "User coverImage updated"));
});

const getUserChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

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
        from: "subsriptions",
        localField: "_id",
        foreignField: "subsciber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        subscribersCount: {
          $size: "$subscribers",
        },
        subscribedToCount: {
          $size: "$subscribedTo",
        },
        isSubscibed: {
          $cond: {
            if: {
              $in: [req.user._id, ["$subscibers.subscriber"]],
            },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        fullname: 1,
        username: 1,
        email: 1,
        avatar: 1,
        coverImage: 1,
        isSubscibed: 1,
        subscribedToCount: 1,
        subscribersCount: 1,
      },
    },
  ]);
  if (!channel.length) {
    throw new APIError(500, "Error! while getting channel Profile");
  }

  return res
    .status(200)
    .json(new APIResponse(200, channel[0], "User channel profile"));
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user?._id),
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
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullname: 1,
                    username: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
  ]);

  if (!user.length) {
    throw new APIError(500, "Error! fetching watchHistory");
  }
  console.log(user);
  return res
    .status(200)
    .json(
      new APIResponse(
        200,
        user[0]?.watchHistory,
        "fetched watchHistory successfullyF"
      )
    );
});

export {
  registerUser,
  loginUser,
  refreshAcessToken,
  logedOutUser,
  updateUserPassword,
  getUserDetails,
  updateUserDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory,
};
