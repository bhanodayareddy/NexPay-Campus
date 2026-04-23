import express from "express";
import {
  topUpWallet,
  getWalletLedger,
  getStudentWalletByUniqueId,
  topUpWalletByStudentUniqueId,
} from "../controllers/walletController.js";

const router = express.Router();

router.post("/topup", topUpWallet);
router.get("/ledger/:student_id", getWalletLedger);
router.get("/student/:student_unique_id", getStudentWalletByUniqueId);
router.post("/topup-by-student-id", topUpWalletByStudentUniqueId);

export default router;