const { urlencoded } = require("body-parser");
const express = require("express");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = 8000;

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./upload");
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({storage});

app.use(urlencoded({ extended: true }));

app.get("/", (req, res) => res.render("home"));
app.post("/upload", upload.single("image"), (req, res) => {
  console.log(req.file);
  res.redirect("/");
});

app.listen(PORT, () => {
  console.log(`app is listening on http://localhost:${PORT}`);
});
