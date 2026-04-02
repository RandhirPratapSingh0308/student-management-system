import express from 'express';
import { getCourses, createCourse, deleteCourse } from '../controllers/course.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getCourses).post(protect, createCourse);
router.route('/:id').delete(protect, deleteCourse);

export default router;
