import express from 'express';
import { getBatches, createBatch, deleteBatch, updateBatch } from '../controllers/batch.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getBatches).post(protect, createBatch);
router.route('/:id').delete(protect, deleteBatch).put(protect, updateBatch);

export default router;
