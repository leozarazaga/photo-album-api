import Debug from "debug";
import bcrypt from "bcrypt";
import jwt, { TokenExpiredError } from "jsonwebtoken";
import { Request, Response } from "express";
import { CreateUserdata } from "../types/User.types";
import { matchedData, validationResult } from "express-validator";
import { handlePrismaError } from "../exceptions/prisma";
import { createUser, getUserbyEmail, getUserbyId } from "../services/user_service";
import { JwtAccessTokenPayload, JwtRefreshTokenPayload } from "../types/JWT.types";
import { StringValue } from "ms";

const debug = Debug("prisma-photos:auth_controller");

// Environment variables ⚙️
const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const ACCESS_TOKEN_LIFETIME = (process.env.ACCESS_TOKEN_LIFETIME as StringValue) || "15min";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const REFRESH_TOKEN_LIFETIME = (process.env.REFRESH_TOKEN_LIFETIME as StringValue) || "1h";

interface LoginRequestBody {
	email: string;
	password: string;
}

/**
 * POST /login
 * 
 * Log in a user by validating credentials and generating JWT tokens.
 * If valid, returns access and refresh tokens.
 */
export const login = async (req: Request, res: Response) => {
	const validationErrors = validationResult(req);
	if (!validationErrors.isEmpty()) {
		res.status(400).send({
			status: "fail",
			data: validationErrors.array(),
		});
		return;
	}

	const { email, password }: LoginRequestBody = matchedData(req);

	//Find user
	const user = await getUserbyEmail(email);
	if (!user) {
		debug("User %s does not exist!", email);
		res.status(401).send({
			status: "fail",
			data: {
				message: "Authorization required",
			},
		});
		return;
	}

	// Verify credentials
	const password_correct = await bcrypt.compare(password, user.password);
	if (!password_correct) {
		debug("Password for user %s is incorrect", email);
		res.status(401).send({
			status: "fail",
			data: {
				message: "Authorization required",
			},
		});
		return;
	}

	// Access token payload
	const payload: JwtAccessTokenPayload = {
		id: user.id,
		first_name: user.first_name,
		last_name: user.last_name,
		email: user.email,
	};

	// Sign payload and get access-token
	if (!ACCESS_TOKEN_SECRET) {
		debug("ACCESS_TOKEN_SECRET is missing in environment");
		res.status(500).send({
			status: "error",
			message: "No access token secret defined",
		});
		return;
	}

	const access_token = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
		expiresIn: ACCESS_TOKEN_LIFETIME,
	});

	// Construct refresh-token payload
	const refresh_payload: JwtRefreshTokenPayload = {
		id: user.id,
	};

	// Sign payload with REFRESH_TOKEN_SECRET and get refresh-token
	if (!REFRESH_TOKEN_SECRET) {
		debug("REFRESH_TOKEN_SECRET is missing in environment");
		res.status(500).send({
			status: "error",
			message: "No refresh token secret defined",
		});
		return;
	}

	const refresh_token = jwt.sign(refresh_payload, REFRESH_TOKEN_SECRET, {
		expiresIn: REFRESH_TOKEN_LIFETIME,
	});

	// Set refresh-token as a http-only cookie
	res.cookie("refresh_token", refresh_token, {
		httpOnly: true,
		sameSite: "strict",
		path: "/refresh",
	});

	res.send({
		status: "success",
		data: {
			access_token,
		},
	});
};

/**
 * POST /refresh
 * 
 * Issue a new access_token using a refresh_token.
 * If valid, returns a new access token.
 */
export const refresh = async (req: Request, res: Response) => {

	// const refresh_token: string | undefined = req.cookies.refresh_token;
	const refresh_token = (req.cookies as { refresh_token?: string }).refresh_token;

	if (!refresh_token) {
		debug("No refresh token found in cookies 😢");
		res.status(401).send({
			status: "fail",
			data: {
				message: "Authorization required",
			},
		});
		return;
	}

	// Verify refresh token and exract payload with user ID
	if (!REFRESH_TOKEN_SECRET) {
		debug("REFRESH_TOKEN_SECRET is missing in environment");
		res.status(500).send({
			status: "error",
			message: "No refresh token secret defined",
		});
		return;
	}

	let refresh_payload: JwtRefreshTokenPayload;

	try {
		refresh_payload = jwt.verify(refresh_token, REFRESH_TOKEN_SECRET) as JwtRefreshTokenPayload;
	} catch (error) {
		debug("JWT Refresh Verify failed: %O", error);

		// If token experied, let the user know
		if (error instanceof TokenExpiredError) {
			res.status(401).send({
				status: "fail",
				message: "Refresh token has expired!",
			});
			return;
		}

		res.status(401).send({
			status: "fail",
			message: "Authorization denied",
		});
		return;
	}

	// Find user's name and email
	const user = await getUserbyId(refresh_payload.id);
	if (!user) {
		debug("User with id %d does not exist", refresh_payload.id);
		res.status(401).send({
			status: "fail",
			data: {
				message: "Authorization required",
			},
		});
		return;
	}

	// Construct new access token payload
	const access_payload: JwtAccessTokenPayload = {
		id: user.id,
		first_name: user.first_name,
		last_name: user.last_name,
		email: user.email,
	};

	// Sign payload with ACCESS_TOKEN_SECRET
	if (!ACCESS_TOKEN_SECRET) {
		debug("ACCESS_TOKEN_SECRET is missing in environment");
		res.status(500).send({
			status: "error",
			message: "No access token secret defined",
		});
		return;
	}

	const access_token = jwt.sign(access_payload, ACCESS_TOKEN_SECRET, {
		expiresIn: ACCESS_TOKEN_LIFETIME,
	});

	res.send({
		status: "success",
		data: {
			access_token,
		},
	});
};

/**
 * POST /register
 * 
 * Registers a new user by hashing their password and saving their details.
 */
export const register = async (req: Request, res: Response) => {
	const validationErrors = validationResult(req);
	if (!validationErrors.isEmpty()) {
		res.status(400).send({
			status: "fail",
			data: validationErrors.array(),
		});
		return;
	}

	const validatedData: CreateUserdata = matchedData(req);

	// Hash + Salt
	const hashed_password = await bcrypt.hash(validatedData.password, SALT_ROUNDS);

	try {
		const user = await createUser({
			...validatedData,
			password: hashed_password,
		});

		res.status(201).send({
			status: "success",
			data: user,
		});
	} catch (error) {
		debug("Error when trying to create a User %o: %O", validatedData, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};
