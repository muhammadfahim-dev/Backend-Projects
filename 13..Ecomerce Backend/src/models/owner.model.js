const { mongoose, Schema } = require("mongoose");

const ownerSchema = new Schema(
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
    products: {
        type : Array,
        default : []
    },
    picture : {
        type : String,
        defaul : "/images/avatar.jpg"
    },
    gstNum : {
        type : String
    }
  },
  { timestamps: true }
);


const Owner = mongoose.model("Owner", ownerSchema)
module.exports = Owner