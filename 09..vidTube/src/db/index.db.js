import mongoose from "mongoose";
import { DB_NAME } from "../constant.js";

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`
    );
    console.log(`db connected at Host : ${connectionInstance.connection.host}`);
  } catch (error) {
    console.log("DB not connected", error);
    process.exit(1);
  }
};

export { connectDB };
