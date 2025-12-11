import app from "./app.js";
import dotenv from "dotenv";
import mongoose from "mongoose"

dotenv.config({
  path: "./.env",
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);
