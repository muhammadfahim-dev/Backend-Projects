const express = require("express")
const fs = require("fs")
const status = require("express-status-monitor")
const zlib = require("zlib")

const app = express()

app.use(status())

fs.createReadStream("./sample.txt").pipe(zlib.createGzip().pipe(fs.createWriteStream("./sample.zip")))

app.get("/", (req, res)=>{
    // fs.readFile("./sample.txt", (error, data)=>{
    //     res.end(data)
    // })  

    const stream = fs.createReadStream("./sample.txt", "utf-8")
    stream.on("data", (chunks)=>{
        res.write(chunks)
    })
    stream.on("end", ()=> res.end())
})

app.listen(9000, ()=>{
    console.log(`app is listening on http://localhost:9000`)
})