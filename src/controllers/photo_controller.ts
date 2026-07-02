import Debug from "debug";
import { Request, Response } from "express";
import { handlePrismaError } from "../exceptions/prisma";
import { createPhoto, deletePhoto, getPhoto, getPhotos, updatePhoto } from "../services/photo_service";
import { matchedData, validationResult } from "express-validator";
import { CreatePhotoData, UpdatePhotoData } from "../types/Photo.types";

const debug = Debug("prisma-books:photo_controller");

/**
 * GET /photos
 * 
 * Retrieve all photos associated with the authenticated user.
 * Returns a list of photos.
 */
export const index = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;

	try {
		const photos = await getPhotos(userId);

		res.send({
			status: "success",
			data: photos,
		});
	} catch (error) {
		debug("Error when trying to query photos for authenticated user %d: %O", userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * GET /photos/:photoId
 * 
 * Retrieve a single photo by its ID for the authenticated user.
 * Returns the photo if found.
 */
export const show = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;
	const photoId = Number(req.params.photoId);

	if (!photoId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
	}

	try {
		const album = await getPhoto(photoId, userId);
		res.send({
			status: "success",
			data: album,
		});
	} catch (error) {
		debug("Error when trying to query a photo with photoId: %d for authenticated userId: %d. %O", photoId, userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * POST /photos
 * 
 * Upload a new photo for the authenticated user.
 * Requires photo data, returns the newly created photo.
 */
export const store = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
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

	const validatedData: CreatePhotoData = matchedData(req);

	try {
		const photo = await createPhoto(userId, validatedData);
		res.status(201).send({
			status: "success",
			data: photo,
		});
	} catch (error) {
		debug("Error when trying to create a photo for authenticated userId: %d. %O", userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * PATCH /photos/:photoId
 * 
 * Update an existing photo for the authenticated user.
 * Returns the updated photo data.
 */
export const update = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;
	const photoId = Number(req.params.photoId);

	if (!photoId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
		return;
	}

	const validationErrors = validationResult(req);

	if (!validationErrors.isEmpty()) {
		res.status(400).send({
			status: "fail",
			data: validationErrors.array(),
		});
		return;
	}

	const validatedData: UpdatePhotoData = matchedData(req);

	try {
		const album = await updatePhoto(userId, photoId, validatedData);
		res.send({
			status: "success",
			data: album,
		});
	} catch (error) {
		debug("Error when trying to update a photo for authenticated userId: %d. %O", userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * DELETE /photos/:photoId
 * 
 * Delete a photo for the authenticated user.
 * Returns a 204 No Content status on success.
 */
export const destroy = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;
	const photoId = Number(req.params.photoId);

	if (!photoId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
		return;
	}

	try {
		await deletePhoto(userId, photoId);
		res.status(204).send();
	} catch (error) {
		debug("Error when trying to delete a photo with photoId: %d for authenticated userId: %d. %O", photoId, userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};