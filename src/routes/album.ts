import express from "express";
import { addPhotos, destroy, index, removePhoto, show, store, update } from "../controllers/album_controller";
import { createAlbumRules, updateAlbumRules } from "../validations/album_rules";

const router = express.Router();

/**
 * GET /albums
 * 
 * Get all albums.
 */
router.get("/", index);

/**
 * GET /albums/:albumId
 * 
 * Get a single album by its ID.
 */
router.get("/:albumId", show);

/**
 * POST /albums
 * 
 * Create a new album.
 */
router.post("/", createAlbumRules, store);

/**
 * PATCH /albums/:albumId
 * 
 * Update an existing album by its ID.
 */
router.patch("/:albumId", updateAlbumRules, update);

/**
 * DELETE /albums/:albumId
 * 
 * Delete an album by its ID.
 */
router.delete("/:albumId", destroy);

/**
 * POST /albums/:albumId/photos
 * 
 * Link a photo to an album.
 */
router.post("/:albumId/photos", addPhotos);

/**
 * DELETE /albums/:albumId/photos/:photoId
 * 
 * Unlink a photo from an album.
 */
router.delete("/:albumId/photos/:photoId", removePhoto);

export default router;
