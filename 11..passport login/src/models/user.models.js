import mongoose from "mongoose";
import bcypt from "bcrypt"

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function(next){
  if(!this.isModified("password")) return next()

  this.password = await bcypt.hash(this.password, 16)

  next()
})

export const User = mongoose.model("User", userSchema)
