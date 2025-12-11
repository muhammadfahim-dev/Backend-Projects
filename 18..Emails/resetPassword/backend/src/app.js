import express from "express";
import cookieParser from "cookie-parser";

const app = express();

// Express middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.static("./public"));
app.use(cookieParser());

// import routes
import userRouter from "./routes/user.routes.js";

// Register Routes
app.use("/api/auth", userRouter);

export default app;
