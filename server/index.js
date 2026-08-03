import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import setupSocket from "./socket.js";
import config from "./config/index.js";

dotenv.config();

const port = config.port;

const server = app.listen(port, () => {
  console.log(`TalkOrbit server running at http://localhost:${port}`);
});

setupSocket(server, app);

mongoose
  .connect(config.databaseUrl)
  .then(() => console.log("DB Connection Successful"))
  .catch((err) => {
    console.error("DB Connection Failed:", err.message);
  });

export default app;
