import { Router } from "express";
import {
  getCallHistory,
  initiateCallRecord,
  updateCallStatus,
} from "../controllers/CallController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const callRoutes = Router();
callRoutes.get("/history", verifyToken, getCallHistory);
callRoutes.post("/initiate", verifyToken, initiateCallRecord);
callRoutes.patch("/status", verifyToken, updateCallStatus);

export default callRoutes;
