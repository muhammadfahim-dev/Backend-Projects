const { Schema, model } = require("mongoose");
const { createHmac, randomBytes } = require("crypto");
const { generateTokenForUser } = require("../utils/authentication.js");

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    salt: {
      type: String,
    },
    avatar: {
      type: String,
      default: "/img/default_user.jpg",
    },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", function (next) {
  const user = this;
  if (!user.isModified("password")) next();

  const salt = randomBytes(16).toString();
  const updatedPassword = createHmac("sha256", salt)
    .update(user.password)
    .digest("hex");

  this.salt = salt;
  this.password = updatedPassword;

  next();
});

userSchema.static(
  "matchPasswordAndGenerateToken",
  async function (email, password) {
    const user = await this.findOne({ email });

    if (!user) throw new Error("User NOT found !");

    const salt = user.salt;
    const hashedPassword = user.password;

    const providedPassword = createHmac("sha256", salt)
      .update(password)
      .digest("hex");

    if (hashedPassword !== providedPassword)
      throw new Error("password not matched");

    const token = generateTokenForUser(user);
    return token;
  }
);


const User = model("User", userSchema);
module.exports = User;
