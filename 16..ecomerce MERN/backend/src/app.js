import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"

const app = express()

// expresss middlewares
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.json({ limit: "16kb" }))
app.use(cookieParser())
app.use(express.static("./public"))
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    methods: ['PUT', 'POST', 'DELETE', 'GET'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'Cache-Control',
        'Expires',
        'Pragma'
    ],
    credentials: true
}))

app.get("/", (req, res) => {
    res.json({ "message": "Okay" })
})


export default app