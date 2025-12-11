import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express()

// express middlewares 
app.use(express.urlencoded({ extended: true, }))
app.use(express.json())
app.use(express.static("./public"))
app.use(cookieParser())
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }))


// import routes Here...
import healthCheckRouter from "./routes/healthcheck.roues.js"
import userRouter from "./routes/user.routes.js"
import errorHandler from "./middlewares/error.middleware.js"


// register routes Here...
app.use("/api/v1/healthcheck", healthCheckRouter)
app.use("/api/v1/users", userRouter)

// checking routes 
app.get("/check", (req, res) => {
    res.status(200).json({ message: "ok" })
})


app.use(errorHandler)

export default app