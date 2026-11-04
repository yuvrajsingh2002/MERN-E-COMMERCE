import express from "express";
import {
    addToCart,
    removeItem,
    updateQuantity,
    getCart
} from "../controllers/cartController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", authMiddleware, addToCart);
router.post("/remove", authMiddleware, removeItem);
router.post("/update", authMiddleware, updateQuantity);
router.get("/", authMiddleware, getCart);

export default router;