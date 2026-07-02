import prisma from "../prisma";
import { CreateAlbumData, UpdateAlbumData } from "../types/Album.types";
import { PhotoId } from "../types/Photo.types";

/**
 * Retrieve all albums belonging to a specific user.
 */
export const getAlbums = (userId: number) => {
    return prisma.album.findMany({
        where: { userId },
    });
};

/**
 * Retrieve a single album by its ID, ensuring it belongs to the authenticated user.
 * Includes associated photos.
 */
export const getAlbum = (albumId: number, userId: number) => {
    return prisma.album.findUniqueOrThrow({
        where: {
            id: albumId,
            userId: userId,
        },
        select: {
            id: true,
            title: true,
            photos: true,
        },
    });
};

/**
 * Create a new album associated with the authenticated user.
 */
export const createAlbum = async (userId: number, data: CreateAlbumData) => {
    return prisma.album.create({
        data: { ...data, userId },
    });
};

/**
 * Update an album by its ID, ensuring it belongs to the authenticated user.
 */
export const updateAlbum = async (userId: number, albumId: number, data: UpdateAlbumData) => {
    return prisma.album.update({
        where: {
            id: albumId,
            userId,
        },
        data,
    });
};

/**
 * Delete an album by its ID, ensuring it belongs to the authenticated user.
 */
export const deleteAlbum = async (userId: number, albumId: number) => {
    return prisma.album.delete({
        where: { id: albumId, userId },
    });
};

/**
 * Link photos to an album by the authenticated user.
 * Connects the given photo IDs to the specified album.
 */
export const addPhotoToAlbum = async (userId: number, albumId: number, photoIdOrIds: PhotoId | PhotoId[]) => {
    const photosArray = Array.isArray(photoIdOrIds) ? photoIdOrIds.map((photo) => photo.id) : [photoIdOrIds.id];

    const album = await prisma.album.findUniqueOrThrow({
        where: { id: albumId, userId },
    });

    const validPhotos = await prisma.photo.findMany({
        where: {
            id: { in: photosArray },
            userId: userId,
        },
        select: { id: true },
    });

    const validPhotoIds = validPhotos.map((photo) => ({ id: photo.id }));

    if (validPhotoIds.length !== photosArray.length) {
        throw new Error("That is not a valid ID");
    }

    return prisma.album.update({
        where: { id: album.id },
        data: {
            photos: { connect: validPhotoIds },
        },
        include: { photos: true },
    });
};

/**
 * Unlink a photo from an album by the authenticated user.
 * Disconnects the given photo ID from the specified album.
 */
export const removePhotoFromAlbum = async (userId: number, albumId: number, photoId: number) => {
    await prisma.album.findUniqueOrThrow({
        where: { id: albumId, userId },
    });

    await prisma.photo.findUniqueOrThrow({
        where: { id: photoId, userId },
    });

    return prisma.album.update({
        where: { id: albumId, userId },
        data: {
            photos: { disconnect: { id: photoId } },
        },
    });
};
