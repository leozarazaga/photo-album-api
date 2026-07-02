import express from "express";
import albumRouter from "./album";
import photoRouter from "./photo";
import profileRouter from "./profile";
import { login, refresh, register } from "../controllers/auth_controller";
import { createUserRules } from "../validations/user_rules";
import { loginRules } from "../validations/auth_rules";
import { validateAcessToken } from "../middlewares/auth/jwt";

const router = express.Router();

/**
 * Root endpoint to verify the server is running.
 * Responds with a fun message and a link.
 */
router.get("/", (_req, res) => {
	res.send({
		status: "success",
		message: "But first, let me take a selfie 🤳 https://www.youtube.com/watch?v=kdemFfbS5H0",
	});
});

// ---------- AUTHENTICATION ROUTES ----------

/**
 * Log in a user. Requires valid credentials.
 * This will generate an authentication token for the user.
 */
router.post("/login", loginRules, login);

/**
 * Refresh authentication token for the user.
 * Allows for token renewal without re-login.
 */
router.post("/refresh", refresh);

/**
 * Register a new user. Validates and creates a user account.
 */
router.post("/register", createUserRules, register);


// ---------- PROFILE ROUTES ----------

/**
 * Profile routes require user authentication.
 * Profile-related actions for viewing and updating a profile.
 */
router.use("/profile", validateAcessToken, profileRouter);


// ---------- ALBUM & PHOTO ROUTES ----------

/**
 * Routes for managing albums and photos.
 * Includes CRUD operations for both albums and photos.
 */
router.use("/albums", validateAcessToken, albumRouter);
router.use("/photos", validateAcessToken, photoRouter); 



/**
 * Catch-all route handler for undefined routes.
 * Responds with a 404 error and a helpful message.
 */
router.use((req, res) => {
	// Respond with 404 and a message in JSON-format
	res.status(404).send({
		status: "fail",
		data: {
			message: `Route ${req.method} ${req.path} does not exist`,
		},
	});
});

export default router;
