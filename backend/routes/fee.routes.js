import express from 'express';
import { getFees, addFee } from '../controllers/fee.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getFees).post(protect, addFee);

export default router;
