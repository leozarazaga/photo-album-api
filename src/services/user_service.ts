import prisma from "../prisma";
import { CreateUserdata, UpdateUserData } from "../types/User.types";

/**
 * Retrieve a user by their email.
 *
 * This function checks if the provided email is already associated with a user in the database.
 *
 * @param email - The user's email address.
 */
export const getUserbyEmail = (email: string) => {
	return prisma.user.findUnique({
		where: { email },
	});
};

/**
 * Find a user by their unique ID.
 *
 * This function retrieves the user data associated with the provided ID.
 *
 * @param userId - The unique ID of the user.
 */
export const getUserbyId = (userId: number) => {
	return prisma.user.findUnique({
		where: { id: userId },
	});
};

/**
 * Register a new user.
 *
 * This function creates a new user using the provided data.
 *
 * @param data - The user data (email, first name, last name, password).
 */
export const createUser = (data: CreateUserdata) => {
	return prisma.user.create({
		data,
		select: {
			email: true,
			first_name: true,
			last_name: true,
		},
	});
};

/**
 * Update an existing user's profile.
 *
 * This function updates the user using the provided data.
 *
 * @param userId - The unique ID of the user to be updated.
 * @param data - The updated user data (email, first name, last name, password).
 */
export const updateUser = (userId: number, data: UpdateUserData) => {
	return prisma.user.update({
		where: { id: userId },
		data,
		select: {
			id: true,
			email: true,
			first_name: true,
			last_name: true,
		},
	});
};

/**
 * Retrieve a user's profile information.
 *
 * Fetches details such as the user's email, first name, and last name.
 *
 * @param userId - The unique ID of the user whose profile is to be fetched.
 */
export const getUserProfile = (userId: number) => {
	return prisma.user.findUnique({
		where: { id: userId },
		select: {
			id: true,
			email: true,
			first_name: true,
			last_name: true,
		},
	});
};
