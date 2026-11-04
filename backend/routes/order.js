import express from "express";
import {
  placeOrder,
  getOrders,
  cancelOrder,
} from "../controllers/orderController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/place", authMiddleware, placeOrder);
router.get("/", authMiddleware, getOrders);
router.put("/cancel/:id", authMiddleware, cancelOrder);

export default router;
