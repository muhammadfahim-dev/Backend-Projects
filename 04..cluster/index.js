const express = require("express")

const app = express()

app.get("/", (req, res)=>{
    res.json({"message" : `Hello from Express server ${process.pid}`})
})

app.listen(8000, ()=>{
    console.log(`app is listening on http://localhost:8000`)
})