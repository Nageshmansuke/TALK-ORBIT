import express from "express";
import http from "http";
import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./express-app.js";
import setupSocket from "./socket.js";
import config from "./config/index.js";
import { connectDb } from "./connect-db.js";

void express;

dotenv.config();

const server = http.createServer(app);
setupSocket(server, app);

connectDb()
  .then(() => {
    app.set("mongooseReady", true);
    console.log("DB Connection Successful");
  })
  .catch((err) => {
    app.set("mongooseReady", false);
    console.error("DB Connection Failed:", err.message);
  });

mongoose.connection.on("connected", () => app.set("mongooseReady", true));
mongoose.connection.on("disconnected", () => app.set("mongooseReady", false));

if (!config.isVercel) {
  server.listen(config.port, () => {
    console.log(`TalkOrbit server running at http://localhost:${config.port}`);
  });
}

export default server;
