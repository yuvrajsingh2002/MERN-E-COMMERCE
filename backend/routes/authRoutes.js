import express from 'express';
import {
signupUser,
loginUser,
getProfile
} from "../controllers/authController.js";

const router = express.Router();

router.post('/signup', signupUser);
router.post('/login', loginUser);
router.get("/profile/:userId",getProfile);

export default router;