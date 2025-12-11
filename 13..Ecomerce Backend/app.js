const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const userRoute = require("./src/routes/user.routes.js")
const ownerRoute = require("./src/routes/owner.rutes.js")
const productRoute = require("./src/routes/product.routes.js")
const connectDB = require("./src/db/index.db.js")


const app = express();
const PORT = 8000;

connectDB().then(()=> console.log("DB connected")).catch((err)=> console.log("DB connection failure"))

app.use(express.urlencoded({ extended: true }));
app.use(express.json())
app.use(express.static(path.resolve("./public")))
app.use(cookieParser())


app.set("view engine", "ejs")
app.set("views", path.resolve("./src/views"))

app.use("/owner", ownerRoute)
app.use("/users", userRoute)
app.use("/products", productRoute)


app.listen(PORT, () => {
  console.log(`app is listening on http://localhost:${PORT}`);
});
