import express from "express";
import {
  addReview,
  getReviews,
  deleteReview,
  updateReview,
} from "../controllers/ReviewController.js";

const router = express.Router();

router.post("/add", addReview);

router.get("/:productId", getReviews);
router.delete("/delete", deleteReview);
router.put("/update", updateReview);

export default router;