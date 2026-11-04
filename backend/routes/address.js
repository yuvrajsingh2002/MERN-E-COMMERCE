
import express from "express";
import {
  saveAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
} from "../controllers/addressController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", authMiddleware, saveAddress);

router.get("/", authMiddleware, getAddresses);

router.put("/update/:id", authMiddleware, updateAddress);

router.delete("/delete/:id", authMiddleware, deleteAddress);

export default router;
