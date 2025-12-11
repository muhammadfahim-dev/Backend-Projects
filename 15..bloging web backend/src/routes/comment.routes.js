const express = require("express")
const Comment = require("../models/comments.model.js")

const router = express.Router()

router.post("/:blogID", async (req, res)=>{
   await Comment.create({
    content : req.body.content,
    createdBy : req.user._id,
    blogId : req.params.blogID
   })

    res.redirect(`/blog/${req.params.blogID}`)
})

module.exports = router