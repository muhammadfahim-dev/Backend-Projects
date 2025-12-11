const Goal = require("../models/goal.models.js");
const asyncHandler = require("express-async-handler");

const getGoals = asyncHandler(async (req, res) => {
  const goals = await Goal.find({});

  res.status(200).json(goals);
});

const setGoal = asyncHandler(async (req, res) => {
  if (!req.body.goal) {
    res.status(400);
    throw new Error("Goal is required");
  }
  const { goal } = req.body;

  const createdGoal = await Goal.create({ goal });
  res.status(201).json({ goal });
});

const updateGoal = asyncHandler(async (req, res) => {
  const goalId = req.params.id;
  if (!goalId) {
    res.status(400);
    throw new Error("Goal id is required");
  }
  let updatedGoal = await Goal.findByIdAndUpdate(goalId, req.body.goal, {
    new: true,
  });

  res.status(201).json({ updateGoal });
});

const deleteGoal = asyncHandler(async (req, res) => {
  const goalId = req.params.id;
  if (!goalId) {
    res.status(400);
    throw new Error("Goal id is required");
  }
  await Goal.findByIdAndDelete(goalId)
  res.status(200).json(goalId);
});

module.exports = {
  setGoal,
  getGoals,
  updateGoal,
  deleteGoal,
};
