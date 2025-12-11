// index.js
import express from "express";
import logger from "./logger.hitesh.js";
import morgan from "morgan";

const app = express();
const PORT = 8000;

app.use(express.json());

const morganFormat = ":method :url :status :response-time";

app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        console.log("Morgan message:", message); // ✅ Should appear
        const parts = message.trim().split(" ");
        const logObject = {
          method: parts[0],
          url: parts[1],
          status: parts[2],
          responseTime: parts[3],
        };
        logger.info(logObject);
      },
    },
  })
);

app.get("/teas", (req, res) => {
  res.send([{ name: "Green Tea", price: 200 }]);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
