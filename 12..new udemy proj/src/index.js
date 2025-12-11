import app from "./app.js";
import dotenv from "dotenv"
import connectDB from "./db/index.db.js"

dotenv.config({
    path: "./.env"
})


const PORT = process.env.PORT
connectDB()
    .then(() => app.listen(PORT, () => {
        console.log(`app is listening on PORT ${PORT}`)
    }))
    .catch((err) => console.log("mongoDB connection failure"))

