import Debug from "debug";
import { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";
import { handlePrismaError } from "../exceptions/prisma";
import { addPhotoToAlbum, createAlbum, deleteAlbum, getAlbum, getAlbums, removePhotoFromAlbum, updateAlbum } from "../services/album_service";
import { CreateAlbumData, UpdateAlbumData } from "../types/Album.types";
import { PhotoId } from "../types/Photo.types";
import { TypedRequestParamsBody } from "../types/Request.types";

const debug = Debug("prisma-photos:album_controller");

/**
 * GET /albums
 * 
 * Retrieve all albums associated with the authenticated user.
 * Returns a list of albums.
 */
export const index = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;

	try {
		const albums = await getAlbums(userId);

		res.send({
			status: "success",
			data: albums,
		});
	} catch (error) {
		debug("Error when trying to query albums for authenticated user %d: %O", userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * GET /albums/:albumId
 * 
 * Retrieve a single album by its ID for the authenticated user.
 * Returns the album if found.
 */
export const show = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;

	const albumId = Number(req.params.albumId);
	if (!albumId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
	}

	try {
		const album = await getAlbum(albumId, userId);
		res.send({
			status: "success",
			data: album,
		});
	} catch (error) {
		debug("Error when trying to query an album with albumId: %d for userId: %d. %O", albumId, userId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * POST /albums
 * 
 * Create a new album for the authenticated user.
 * Requires album data, returns the newly created album.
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

	const validatedData: CreateAlbumData = matchedData(req);

	try {
		const album = await createAlbum(userId, validatedData);
		res.status(201).send({
			status: "success",
			data: album,
		});
	} catch (error) {
		debug("Error when trying to create an Album: %O", error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * PATCH /albums/:albumId
 * 
 * Update an existing album for the authenticated user.
 * Returns the updated album data.
 */
export const update = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;

	const albumId = Number(req.params.albumId);
	if (!albumId) {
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

	const validatedData: UpdateAlbumData = matchedData(req);

	try {
		const album = await updateAlbum(userId, albumId, validatedData);
		res.send({
			status: "success",
			data: album,
		});
	} catch (error) {
		debug("Error when trying to update an Album: %O", albumId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * DELETE /albums/:albumId
 * 
 * Delete an album for the authenticated user by album ID.
 * Returns a 204 No Content status on success.
 */
export const destroy = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;
	const albumId = Number(req.params.albumId);

	if (!albumId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
		return;
	}

	try {
		await deleteAlbum(userId, albumId);
		res.status(204).send();
	} catch (error) {
		debug("Error when trying to delete an Album: #%d: %O", albumId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * POST /albums/:albumId/photos
 * 
 * Add photos to an album for the authenticated user.
 * Returns the album with the added photos.
 */
export const addPhotos = async (req: TypedRequestParamsBody<{ albumId: number }, PhotoId | PhotoId[]>, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;
	const albumId = Number(req.params.albumId);

	if (!albumId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
		return;
	}

	try {
		const album = await addPhotoToAlbum(userId, albumId, req.body);

		res.status(201).send({
			status: "success",
			data: album,
		});

	} catch (error) {
		debug("Error when trying to add a Photo to Album: #%d: %O", albumId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};

/**
 * DELETE /albums/:albumId/photos/:photoId
 * 
 * Remove a photo from an album for the authenticated user.
 * Returns a 204 No Content status on success.
 */
export const removePhoto = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new Error("Unauthorized: User not found");
	}

	const userId = req.user.id;

	const albumId = Number(req.params.albumId);
	const photoId = Number(req.params.photoId);

	if (!albumId || !photoId) {
		res.status(400).send({
			status: "fail",
			message: "That is not a valid ID",
		});
		return;
	}

	try {
		await removePhotoFromAlbum(userId, albumId, photoId);
		res.status(204).send();

	} catch (error) {
		debug("Error when trying to remove Photo #%d from Album: #%d: %O", photoId, albumId, error);
		const { status_code, body } = handlePrismaError(error);
		res.status(status_code).send(body);
	}
};


