// logger.hitesh.js
import { createLogger, format, transports } from "winston";
const { combine, timestamp, colorize, printf } = format;

const consoleLogFormat = combine(
  colorize(),
  timestamp(),
  printf(({ level, message, timestamp }) => {
    return `${timestamp} ${level}: ${
      typeof message === "object" ? JSON.stringify(message) : message
    }`;
  })
);

const logger = createLogger({
  level: "info",
  transports: [
    new transports.Console({ format: consoleLogFormat }),
    new transports.File({ filename: "app.log" }),
  ],
});

export default logger;
