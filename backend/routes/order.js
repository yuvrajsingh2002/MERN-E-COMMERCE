import express from 'express';
import { placeOrder, getOrders,cancelOrder } from "../controllers/orderController.js";

const router = express.Router();

router.post('/place', placeOrder);
router.get("/:userId", getOrders);
router.put("/cancel/:id",cancelOrder);

export default router;