import express from "express";
const router = express.Router();
import { registerUser,login, fogotPassword ,resetPassword,profile, updateProfile } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

router.post("/signup", registerUser);
router.post("/login", login);
// router.post("/logout", logout);
router.post("/forgot-password", fogotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/profile", protect, profile);
router.patch("/update-profile", protect, updateProfile);

export default router;
