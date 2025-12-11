import mongoose from "mongoose";


const connectDB = async (req, res)=>{
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}`)
    } catch (error) {
        console.log("Error ! failure of mongoDB")
    }
}

export default connectDB