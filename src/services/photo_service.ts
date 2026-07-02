import prisma from "../prisma";
import { CreatePhotoData, UpdatePhotoData } from "../types/Photo.types";

/**
 * Retrieve all photos belonging to a specific user.
 */
export const getPhotos = (userId: number) => {
	return prisma.photo.findMany({
		where: { userId },
		select: {
			id: true,
			title: true,
			url: true,
			comment: true
		}
	});
};

/**
 * Retrieve a single photo by its ID, ensuring it belongs to the authenticated user.
 * Includes associated albums.
 */
export const getPhoto = (photoId: number, userId: number) => {
	return prisma.photo.findUniqueOrThrow({
		where: { id: photoId, userId },
		select: {
			id: true,
			title: true,
			url: true,
			comment: true,
		}		
	});
};

/**
 * Create a new photo associated with the authenticated user.
 */
export const createPhoto = async (userId: number, data: CreatePhotoData) => {
	return prisma.photo.create({
		data: { ...data, userId },
	});
};

/**
 * Update a photo by its ID, ensuring it belongs to the authenticated user.
 */
export const updatePhoto = async (userId: number, photoId: number, data: UpdatePhotoData) => {
	return prisma.photo.update({
		where: { id: photoId, userId },
		data,
	});
};

/**
 * Delete a photo by its ID, ensuring it belongs to the authenticated user.
 */
export const deletePhoto = async (userId: number, photoId: number) => {
	return prisma.photo.delete({
		where: {
			id: photoId,
			userId,
		},
	});
};
