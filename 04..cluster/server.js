const cluster = require("cluster");
const os = require("os");
const express = require('express')

let totalcpu = os.cpus().length;

if (cluster.isPrimary) {
  for (let i = 0; i < totalcpu; i++) {
    cluster.fork()
  }
} else {
  const app = express();

  app.get("/", (req, res) => {
    res.json({ message: `Hello from Express server ${process.pid}` });
  });

  app.listen(8000, () => {
    console.log(`app is listening on http://localhost:8000`);
  });
}
