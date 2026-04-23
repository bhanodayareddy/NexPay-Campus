import express from "express";
import { addCollege, getColleges } from "../controllers/collegeController.js";

const router = express.Router();

router.post("/add", addCollege);
router.get("/", getColleges);

export default router;