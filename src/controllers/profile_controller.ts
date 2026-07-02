import Debug from "debug";
import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { getUserProfile, updateUser } from "../services/user_service";
import { matchedData, validationResult } from "express-validator";
import { UpdateUserData } from "../types/User.types";
import { handlePrismaError } from "../exceptions/prisma";

const debug = Debug("prisma-photos:profile_controller");
const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;

/**
 * POST /profile
 * 
 * Retrieve a user's profile data by user ID.
 * Requires authentication, returns user details if valid.
 */
export const getProfile = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("🚨 Unauthorized access. No authenticated user found. Please secure this route immediately!");
	}

	const user = await getUserProfile(req.user.id);

	if (!user) {
		throw new Error("User not found!");
	}
	res.send({
		status: "success",
		data: user,
	});
};

/**
 * PATCH /profile
 * 
 * Update a user's profile data (including password hashing).
 * Returns updated user data if successful.
 */
export const updateProfile = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("🚨 Unauthorized access attempt! No authenticated user found. Did someone forget to secure this route? Fix it NOW! 😡🔥");
	}

	const userId = req.user.id;

	const validationErrors = validationResult(req);

	if (!validationErrors.isEmpty()) {
		res.status(400).send({
			status: "fail",
			data: validationErrors.array(),
		});
		return;
	}

	const validatedData: UpdateUserData = matchedData(req);

	if (validatedData.password) {
		validatedData.password = await bcrypt.hash(validatedData.password, SALT_ROUNDS);
	}

	try {
		const user = await updateUser(userId, validatedData);

		res.send({
			status: "success",
			data: user,
		});
	} catch (error) {
		debug("Error when trying to get authenticated user %d: %O", userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

