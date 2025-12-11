import { app } from "./app.js";
import dotenv from "dotenv";
import connectDB from "./db/index.js";



dotenv.config({
  path: "./.env",
});


connectDB()
  .then(() => {
    const PORT = process.env.PORT || 8001;
    app.listen(PORT, () => {
      console.log(`app is listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.log("DB connection failure", err));
