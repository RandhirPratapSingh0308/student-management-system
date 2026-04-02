import express from 'express';
import {
    createTestSeries,
    getTestSeries,
    updateTestSeries,
    deleteTestSeries,
    addQuestion,
    getQuestions,
    updateQuestion,
    deleteQuestion,
    assignTestToStudent,
    getTestAssignments,
    getAssignedTests,
    submitTest,
    getResults
} from '../controllers/test.controller.js';
import { protect, admin } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Admin routes
router.post('/series', protect, admin, createTestSeries);
router.get('/series', protect, getTestSeries);
router.put('/series/:id', protect, admin, updateTestSeries);
router.delete('/series/:id', protect, admin, deleteTestSeries);

router.post('/questions', protect, admin, addQuestion);
router.get('/questions/:testSeriesId', protect, getQuestions);
router.put('/questions/:id', protect, admin, updateQuestion);
router.delete('/questions/:id', protect, admin, deleteQuestion);

router.post('/assign', protect, admin, assignTestToStudent);
router.get('/assignments/:testSeriesId', protect, admin, getTestAssignments);

// Student routes (also accessible to admin for monitoring)
router.get('/assigned', protect, getAssignedTests);
router.post('/submit', protect, submitTest);
router.get('/results', protect, getResults);

export default router;
