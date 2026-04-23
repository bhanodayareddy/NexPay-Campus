import express from "express";
import { getKioskByDeviceCode } from "../controllers/kioskController.js";

const router = express.Router();

router.get("/device/:device_code", getKioskByDeviceCode);

export default router;