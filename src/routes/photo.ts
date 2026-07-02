import express from "express";
import { destroy, index, show, store, update } from "../controllers/photo_controller";
import { createPhotoRules, updatePhotoRules } from "../validations/photo_rules";

const router = express.Router();

/**
 * GET /photos
 * 
 * Get all photos.
 */
router.get("/", index);

/**
 * GET /photos/:photoId
 * 
 * Get a single photo by its ID.
 */
router.get("/:photoId", show);

/**
 * POST /photos
 * 
 * Create a new photo.
 */
router.post("/", createPhotoRules, store);

/**
 * PATCH /photos/:photoId
 * 
 * Update an existing photo by its ID.
 */
router.patch("/:photoId", updatePhotoRules, update);

/**
 * DELETE /photos/:photoId
 * 
 * Delete a photo by its ID.
 */
router.delete("/:photoId", destroy);

export default router;
