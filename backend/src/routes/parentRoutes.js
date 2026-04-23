import express from "express";
import {
  registerParent,
  registerParentWithStudent,
  loginParent,
} from "../controllers/parentController.js";

const router = express.Router();

router.post("/register", registerParent);
router.post("/register-with-student", registerParentWithStudent);
router.post("/login", loginParent);

export default router;