import express from "express";
import indexRouter from "./routes/index.routes.js";
import userRouter from "./routes/user.routes.js";
import path from "path";
import connectDB from "./db/index.js";
import passport from "passport";
import { passportLogin } from "./middlewares/passport.middleware.js";
import session from "express-session";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";
dotenv.config({
  path: "./.env",
});

const app = express();
const PORT = 8000;

// connect to MongoDB
connectDB()
  .then(() => console.log("DB connected sucessfully...."))
  .catch((err) => console.log("DB failure ", err));

// middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// passport login middlewares
app.use(
  session({
    secret: "fahim",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
    }),
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.use(passport.session());
app.use(passport.initialize());
passportLogin(passport);

// ejs
app.set("view engine", "ejs");
app.set("views", path.resolve("./src/views"));

// routes
app.use("/", indexRouter);
app.use("/users", userRouter);

app.listen(PORT, () => {
  console.log(`app is listening on http://localhost:${PORT}`);
});
