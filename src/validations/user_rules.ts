import { body } from "express-validator";
import { getUserbyEmail } from "../services/user_service";

/**
 * Custom validation function to check if the email already exists in the database.
 * Throws an error if the email is already registered.
 * 
 * @param value - The email value to check.
 */
const validateEmailDoesNotExist = async (value: string) => {
	const user = await getUserbyEmail(value);

	if (user) {
		throw new Error("Email already exists!");
	}
};

export const createUserRules = [
	body("email")
	.trim().isEmail().withMessage("email must be a valid email address").bail()
	.custom(validateEmailDoesNotExist),

	body("password")
	.isString().withMessage("password must be a string").bail()
	.notEmpty().withMessage("password is required").bail()
	.isLength({min: 6}).withMessage("password must be at least 6 characters long"),

	body("first_name")
	.isString().withMessage("first name must be a string").bail()
	.trim().isLength({min: 3}).withMessage("first name must be at least 3 characters long"),

	body("last_name")
	.isString().withMessage("last name must be a string").bail()
	.trim().isLength({min: 3}).withMessage("last name must be at least 3 characters long"),
]

export const updateUserRules = [
	body("email")
	.optional()
	.trim().isEmail().withMessage("email must be a valid email address").bail()
	.custom(validateEmailDoesNotExist),

	body("password")
	.optional()
	.isString().withMessage("password must be a string").bail()
	.notEmpty().withMessage("password is required").bail()
	.isLength({min: 6}).withMessage("password must be at least 6 characters long"),

	body("first_name")
	.optional()
	.isString().withMessage("first name must be a string").bail()
	.trim().isLength({min: 3}).withMessage("first name must be at least 3 characters long"),

	body("last_name")
	.optional()
	.isString().withMessage("last name must be a string").bail()
	.trim().isLength({min: 3}).withMessage("last name must be at least 3 characters long"),
]
