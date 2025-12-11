const { mongoose, Schema } = require("mongoose");

const userSchema = new Schema(
  {
    fullname: {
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
    cart: {
      type: Array,
      default: [],
    },
    isAdmin: {
      type: Boolean,
    },
    order: {
        type : Array,
        default : []
    },
    contact : {
        type : Number
    },
    picture : {
        type : String,
        defaul : "/images/avatar.jpg"
    }
  },
  { timestamps: true }
);


const User = mongoose.model("User", userSchema)
module.exports = User