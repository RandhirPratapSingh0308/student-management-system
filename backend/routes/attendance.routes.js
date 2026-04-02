import express from 'express';
import { getAttendance, markAttendance } from '../controllers/attendance.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getAttendance).post(protect, markAttendance);

export default router;
