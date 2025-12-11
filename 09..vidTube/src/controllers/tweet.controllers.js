import { APIResponse } from "../utils/APIresponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import { Tweet } from "../models/tweet.models.js";

const createTweet = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content) {
    throw new APIError(400, "content is required");
  }

  if (!req.user._id) {
    throw new APIError(400, "You are unauthorized");
  }

  const tweet = await Tweet.create({
    content,
    owner: req.user._id,
  });

  return res
    .status(201)
    .json(new APIResponse(201, tweet, "tweet created sucessfully"));
});

const getUserTweets = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  if (!userId) {
    throw new APIError(400, "You are anauthorized");
  }

  const userTweet = await Tweet.find({ owner: userId });

  if (!userTweet) {
    throw new APIError(404, "tweets not found");
  }

  return res
    .status(200)
    .json(new APIResponse(200, userTweet, "tweets fetched successfully"));
});

const updateTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const { content } = req.body;

  if (!tweetId || !tweet) {
    throw new APIError(400, "tweet id and content is required");
  }

  const tweet = await Tweet.findById(tweetId);

  if (!tweet) {
    throw new APIError(404, "tweet not found");
  }

  const updatedTweet = await Tweet.findByIdAndUpdate(
    tweetId,
    {
      $set: {
        content,
      },
    },
    { new: true }
  );

  return res.status(200).json(200, updatedTweet, "tweet updated successfully");
});

const deleteTweet = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!tweetId) {
    throw new APIError(400, "tweet id is required");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new APIError(404, "tweet not found");
  }

  await tweet.deleteOne();

  return res.status(200).json(200, null, "tweet deleted successfully");
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
