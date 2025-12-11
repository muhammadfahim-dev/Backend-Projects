const express = require("express")
const dotenv = require("dotenv").config()
const {connectDB} = require("./db/index.db.js")
const errorHandler = require("./middlewares/error.middlewares.js")

const goalRoute = require("./routes/goal.routes.js")


const app = express()
const PORT = process.env.PORT || 5000

app.use(express.urlencoded({extended : true}))

connectDB().then(()=> console.log("DB connected")).catch((err)=> console.log("DB connection failure"))

app.use("/api/goal", goalRoute)
app.use(errorHandler)

app.listen(PORT, ()=> {
    console.log(`app is listening on http://localhost:${PORT}`)
})