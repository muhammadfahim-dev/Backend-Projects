import app from "./app.js";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

dotenv.config({
  path: "./.env",
});

connectDB()
  .then(() => {
    const PORT = process.env.PORT || 8000;

    app.listen(PORT, () => console.log(`server is listening on PORT ${PORT}`));
  })
  .catch((err) => console.log(err.message || "DB connection failure"));
