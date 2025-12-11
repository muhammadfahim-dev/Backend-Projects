const { mongoose, Schema } = require("mongoose");

const productSchema = new Schema(
  {
    image: {
      type: String,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
    },
    discount: {
      type: Number,
      default: 0,
    },
    bgcolor: {
      type: String,
    },
    panelColor: {
        type : String,
    },
    textColor : {
        type : String
    }
  },
  { timestamps: true }
);


const Product = mongoose.model("User", productSchema)
module.exports = Product