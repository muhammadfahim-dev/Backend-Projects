const http = require("http")
const fs = require("fs")
const path = require("path")


console.log(http.ServerResponse)

const server = http.createServer((req, res) => {
    const filePath = path.join(__dirname, req.url === "/" ? "index.html" : req.url)

    const extName = String(path.extname(filePath)).toLowerCase()

    const mimeTypes = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript",
        ".png": "image/png",
    }

    let contentType = mimeTypes[extName] || "application/octet-stream"

    fs.readFile(filePath, (err, data) => {
        if (err) {
            if (err.code === "ENOENT") {
                res.writeHead(404,["page not found"], { 'content-type': "text/html" })
                res.end("404 page not found")
            }
        } else {
            res.writeHead(200, ["okay"],{ "content-type": contentType })
            res.end(data, "utf-8")
        }
    })

})



server.listen(8000, () => {
    console.log(`server is listening on http://localhost:8000`)
})

