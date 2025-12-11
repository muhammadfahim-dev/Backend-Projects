const {mongoose, Schema} = require("mongoose")


const goalSchema = Schema({
    goal : {
        type :String,
        required : true
    }
},
 {timeStamps : true})


const Goal = mongoose.model("Goal", goalSchema)
module.exports = Goal