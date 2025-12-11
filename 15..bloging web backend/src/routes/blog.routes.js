const express = require("express");
const upload = require("../middlewares/multer.middleware");
const Blog = require("../models/blog.model.js");
const Comment =  require("../models/comments.model.js")

const router = express.Router();

router.get("/new-blog", (req, res) => {
  res.render("addBlog", {
    user: req.user,
  });
});

router.post("/", upload.single("coverImage"), async (req, res) => {
  const { title, body } = req.body;
  const blog = await Blog.create({
    title,
    body,
    createdBy: req.user._id,
    coverImage: `${req.file?.filename}`,
  });

  return res.redirect(`/blog/${blog._id}`);
});

router.get("/:id", async (req, res) => {
    const blog = await Blog.findById(req.params.id).populate("createdBy")
    const comments = await Comment.find({blogId : req.params.id}).populate("createdBy")
  res.render("blog", {
    user: req.user,
    blog,
    comments
  });
});

module.exports = router;
/uploads/