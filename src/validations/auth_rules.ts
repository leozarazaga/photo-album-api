import {body} from 'express-validator'

export const loginRules = [
	body("email")
	.trim().isEmail().withMessage("email must be a valid email address"),

	body("password")
	.isString().withMessage("password must be a string")
]
