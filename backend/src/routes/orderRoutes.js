import express from "express";
import {
  createOrder,
  getLiveOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/create", createOrder);
router.get("/live", getLiveOrders);
router.patch("/:order_id/status", updateOrderStatus);

export default router;