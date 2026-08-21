import http from "http";
import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import setupSocket from "./socket.js";
import config from "./config/index.js";

dotenv.config();

const server = http.createServer(app);
setupSocket(server, app);

if (config.databaseUrl) {
  mongoose
    .connect(config.databaseUrl)
    .then(() => console.log("DB Connection Successful"))
    .catch((err) => {
      console.error("DB Connection Failed:", err.message);
    });
} else {
  console.error("DATABASE_URL is not set");
}

if (!config.isVercel) {
  server.listen(config.port, () => {
    console.log(`TalkOrbit server running at http://localhost:${config.port}`);
  });
}

export default server;
