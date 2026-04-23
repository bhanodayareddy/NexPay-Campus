import express from "express";
import { addMenuItem, getMenuByCanteen } from "../controllers/menuController.js";

const router = express.Router();

router.post("/add", addMenuItem);
router.get("/", getMenuByCanteen);

export default router;