const {Schema, mongoose} = require("mongoose")

const blogSchema = new Schema({
    title : {
        type : String,
        required : true
    },
    body : {
        type : String,
        required : true
    },
    coverImage : {
        type : String,
        default : "/img/default_user.jpg"
    },
    createdBy : {
        type : Schema.Types.ObjectId,
        ref : "User"
    }
}, {timestamps : true})

const Blog = mongoose.model("Blog", blogSchema)
module.exports = Blog