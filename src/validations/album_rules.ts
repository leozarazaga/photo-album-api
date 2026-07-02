import { body } from "express-validator";

export const createAlbumRules = [
	body("title")
	.isString().withMessage("title has to be a string")
	.trim().isLength({min: 3}).withMessage("has to be at least 3 characters long"),

];

export const updateAlbumRules = [
	body("title")
	.isString().withMessage("title has to be a string")
	.trim().isLength({min: 3}).withMessage("has to be at least 3 characters long")
];


