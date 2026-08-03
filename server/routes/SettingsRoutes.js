import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/SettingsController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const settingsRoutes = Router();
settingsRoutes.get("/", verifyToken, getSettings);
settingsRoutes.patch("/", verifyToken, updateSettings);

export default settingsRoutes;
