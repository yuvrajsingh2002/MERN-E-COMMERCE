
import express from "express";

import {
    signupUser,
    loginUser,
    logoutUser,
    getProfile
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signupUser);
router.post("/login", loginUser);
router.post("/logout", authMiddleware, logoutUser);
router.get("/profile/:userId", authMiddleware, getProfile);

export default router;
