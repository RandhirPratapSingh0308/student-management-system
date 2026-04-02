import express from 'express';
import { getStudents, createStudent, updateStudentStatus, deleteStudent, updateStudent } from '../controllers/student.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/').get(protect, getStudents).post(protect, createStudent);
router.route('/:id').get(protect, (req, res) => res.status(501).json({message: 'Not implemented'})).put(protect, updateStudent).delete(protect, deleteStudent);
router.route('/status/:id').put(protect, updateStudentStatus);

export default router;
