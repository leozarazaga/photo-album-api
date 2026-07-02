import { body } from "express-validator";

export const createPhotoRules = [
	body("title")
	.isString().withMessage("title has to be a string").bail()
	.trim().isLength({min: 3}).withMessage("has to be at least 3 characters long"),

	body("url")
	.isString().withMessage("url has to be a string").bail()
	.isURL().withMessage("has to be an URL").bail(),

	body("comment")
	.optional()
	.isString().withMessage("comment has to be a string").bail()
	.trim().isLength({min: 3}).withMessage("has to be at least 3 characters long"),
];

export const updatePhotoRules = [
	body("title")
	.optional()
	.isString().withMessage("title has to be a string").bail()
	.trim().isLength({min: 3}).withMessage("has to be at least 3 characters long"),

	body("url")
	.optional()
	.isString().withMessage("url has to be a string").bail()
	.isURL().withMessage("has to be an URL").bail(),

	body("comment")
	.optional()
	.isString().withMessage("comment has to be a string").bail()
	.trim().isLength({min: 3}).withMessage("has to be at least 3 characters long"),
];
