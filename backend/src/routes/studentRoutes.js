import express from "express";
import {
  createStudent,
  getStudentByParentId,
  updateStudentSecretCode,
  getStudentOrderHistory,
} from "../controllers/studentController.js";

const router = express.Router();

router.post("/", createStudent);
router.get("/parent/:parent_id", getStudentByParentId);
router.patch("/:student_unique_id/secret-code", updateStudentSecretCode);
router.get("/:student_unique_id/orders", getStudentOrderHistory);

export default router;