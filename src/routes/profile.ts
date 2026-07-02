import express from "express";
import { getProfile, updateProfile, } from "../controllers/profile_controller";
import { updateUserRules } from "../validations/user_rules";

const router = express.Router();

/**
 * GET /profile
 * 
 * Get the authenticated user's profile information.
 */
router.get("/", getProfile);

/**
 * PATCH /profile
 * 
 * Update the authenticated user's profile.
 */
router.patch("/", updateUserRules, updateProfile);

export default router;
