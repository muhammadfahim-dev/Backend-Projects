const express = require("express");
const path = require("path");
const userRoute = require("./src/routes/user.routes.js");
const connectDB = require("./src/db/index.db.js");
const { checkAuthToken } = require("./src/middlewares/auth.middlewares.js");
const cookieParser = require("cookie-parser")
const blogRouter = require("./src/routes/blog.routes.js")
const Blog = require("./src/models/blog.model.js")
const commentRoute = require("./src/routes/comment.routes.js")


const app = express();
const PORT = 8000;

connectDB()
  .then(() => console.log("DB connected"))
  .catch((error) => console.log("DB connection failure"));

app.set("view engine", "ejs");
app.set("views", path.resolve("./src/views"));

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())
app.use(checkAuthToken("token"))
app.use(express.static(path.resolve("./public")))

app.get("/", async (req, res) => {
  const allBlogs = await Blog.find({})
  res.render("home", {
    user : req.user,
    allbolgs : allBlogs
  });
});

app.use("/user", userRoute);
app.use("/blog", blogRouter)
app.use("/comment", commentRoute)

app.listen(PORT, () => {
  console.log(`app is listening on http://localhost:${PORT}`);
});
