import express from 'express';
import { registerAdmin, loginAdmin, logoutAdmin, getProfile } from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.post('/logout', logoutAdmin);
router.get('/profile', protect, getProfile);

export default router;
