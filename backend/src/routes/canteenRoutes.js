import express from "express";
import {
  addCanteen,
  getCanteensByCollege,
} from "../controllers/canteenController.js";

const router = express.Router();

router.post("/add", addCanteen);
router.get("/", getCanteensByCollege);

export default router;