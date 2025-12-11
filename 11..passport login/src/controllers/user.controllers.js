import { User } from "../models/user.models.js";

const registerUser = async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  if (
    [username, email, password, confirmPassword].some((field) => field === "")
  ) {
    res.render("register", {
      error: "All fields are required",
    });
  }

  if (password !== confirmPassword) {
    res.render("register", {
      error: "passwords not matched",
    });
  }

  const existedUser = await User.findOne({ email });
  if (existedUser) {
    return res.render("register", {
      error: "user all ready register",
    });
  }

  const user = await User.create({
    username,
    password,
    email,
  });

  if (!user) {
    res.render("register", {
      error: "Error While creating user",
    });
  }

  res.render("login");
};

export { registerUser };
