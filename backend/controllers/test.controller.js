import mongoose from 'mongoose';
import { TestSeries } from '../models/testSeries.model.js';
import { Question } from '../models/question.model.js';
import { TestAttempt } from '../models/testAttempt.model.js';
import { TestAccess } from '../models/testAccess.model.js';
import { Student } from '../models/student.model.js';

// --- Test Series Management (Admin) ---

export const createTestSeries = async (req, res) => {
    try {
        const { title, description, duration } = req.body;
        const testSeries = await TestSeries.create({
            title,
            description,
            duration,
            createdBy: req.user._id
        });
        res.status(201).json(testSeries);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getTestSeries = async (req, res) => {
    try {
        const testSeries = await TestSeries.find().populate('createdBy', 'username');
        res.json(testSeries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateTestSeries = async (req, res) => {
    try {
        const { title, description, duration } = req.body;
        const testSeries = await TestSeries.findByIdAndUpdate(
            req.params.id,
            { title, description, duration },
            { new: true }
        );
        if (!testSeries) return res.status(404).json({ message: 'Test series not found' });
        res.json(testSeries);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteTestSeries = async (req, res) => {
    try {
        const testSeries = await TestSeries.findByIdAndDelete(req.params.id);
        if (!testSeries) return res.status(404).json({ message: 'Test series not found' });
        
        // Cleanup related records
        await Question.deleteMany({ testSeriesId: req.params.id });
        await TestAccess.deleteMany({ testSeriesId: req.params.id });
        await TestAttempt.deleteMany({ testSeriesId: req.params.id });
        
        res.json({ message: 'Test series deleted' });
    } catch (error) {
        console.error('Delete Test Series Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// --- Question Management (Admin) ---

export const addQuestion = async (req, res) => {
    try {
        const { testSeriesId, questionText, options, explanation } = req.body;
        const question = await Question.create({
            testSeriesId,
            questionText,
            options,
            explanation
        });
        
        // Update total questions in TestSeries
        await TestSeries.findByIdAndUpdate(testSeriesId, { $inc: { totalQuestions: 1 } });
        
        res.status(201).json(question);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getQuestions = async (req, res) => {
    try {
        const questions = await Question.find({ testSeriesId: req.params.testSeriesId });
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateQuestion = async (req, res) => {
    try {
        const { questionText, options, explanation } = req.body;
        const question = await Question.findByIdAndUpdate(
            req.params.id,
            { questionText, options, explanation },
            { new: true }
        );
        if (!question) return res.status(404).json({ message: 'Question not found' });
        res.json(question);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('--- Question Deletion Started ---');
        console.log('Target ID:', id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.error('Invalid Question ID format:', id);
            return res.status(400).json({ message: 'Invalid question ID format' });
        }

        const question = await Question.findByIdAndDelete(id);
        if (!question) {
            console.warn('Question not found in database:', id);
            return res.status(404).json({ message: 'Question not found' });
        }
        
        console.log('Question deleted successfully:', id);
        console.log('Updating TestSeries total count for:', question.testSeriesId);
        
        if (question.testSeriesId) {
            try {
                const updatedSeries = await TestSeries.findByIdAndUpdate(
                    question.testSeriesId, 
                    { $inc: { totalQuestions: -1 } },
                    { new: true }
                );
                if (!updatedSeries) {
                    console.warn('Associated TestSeries not found, count not decremented:', question.testSeriesId);
                } else {
                    console.log('TestSeries count updated. New total:', updatedSeries.totalQuestions);
                }
            } catch (seriesError) {
                console.error('Error updating TestSeries count:', seriesError);
                // We don't fail the whole request since the question IS deleted
            }
        }
        
        console.log('--- Question Deletion Completed ---');
        res.json({ message: 'Question deleted successfully' });
    } catch (error) {
        console.error('CRITICAL: Delete Question Error:', error);
        res.status(500).json({ 
            message: 'Server error during question deletion', 
            error: error.message 
        });
    }
};

// --- Test Assignment (Admin) ---

export const assignTestToStudent = async (req, res) => {
    try {
        const { studentId, testSeriesId } = req.body;
        
        // Check if already assigned
        const existing = await TestAccess.findOne({ studentId, testSeriesId });
        if (existing) {
            return res.status(400).json({ message: 'Test already assigned to this student' });
        }

        const access = await TestAccess.create({
            studentId,
            testSeriesId,
            assignedBy: req.user._id
        });
        res.status(201).json(access);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getTestAssignments = async (req, res) => {
    try {
        const { testSeriesId } = req.params;
        const assignments = await TestAccess.find({ testSeriesId });
        res.json(assignments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Student Actions ---

export const getAssignedTests = async (req, res) => {
    try {
        // Link student by username (which is studentId)
        const student = await Student.findOne({ studentId: req.user.username });
        if (!student) {
            console.error('Student record not found for username:', req.user.username);
            return res.status(404).json({ message: 'Student record not found' });
        }

        const assignments = await TestAccess.find({ studentId: student._id }).populate('testSeriesId');
        res.json(assignments.map(a => a.testSeriesId));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const submitTest = async (req, res) => {
    try {
        console.log('--- Test Submission Started ---');
        const { testSeriesId, answers } = req.body;
        console.log('Test Series ID:', testSeriesId);
        console.log('User:', req.user.username);

        const student = await Student.findOne({ studentId: req.user.username });
        if (!student) {
            console.error('Student record not found for:', req.user.username);
            return res.status(404).json({ message: 'Student record not found' });
        }
        
        const questions = await Question.find({ testSeriesId });
        console.log(`Found ${questions.length} questions for this test`);

        let score = 0;
        const evaluatedAnswers = answers.map(ans => {
            const question = questions.find(q => q._id.toString() === ans.questionId);
            if (!question) {
                console.warn(`Question ${ans.questionId} not found in series`);
                return { ...ans, isCorrect: false };
            }
            const isCorrect = question.options[ans.selectedOptionIndex]?.isCorrect || false;
            if (isCorrect) score++;
            return { ...ans, isCorrect };
        });

        console.log('Evaluation completed. Score:', score);

        const attempt = await TestAttempt.findOneAndUpdate(
            { studentId: student._id, testSeriesId },
            { 
                answers: evaluatedAnswers,
                score,
                totalQuestions: questions.length,
                completedAt: new Date()
            },
            { upsert: true, new: true }
        );

        console.log('Test attempt saved/updated. ID:', attempt._id);
        console.log('--- Test Submission Completed ---');
        res.status(201).json(attempt);
    } catch (error) {
        console.error('CRITICAL: Submit Test Error:', error);
        res.status(400).json({ message: error.message });
    }
};

export const getResults = async (req, res) => {
    try {
        const query = {};
        if (req.user.role === 'admin') {
            if (req.query.studentId) query.studentId = req.query.studentId;
            if (req.query.testSeriesId) query.testSeriesId = req.query.testSeriesId;
        } else {
            const student = await Student.findOne({ studentId: req.user.username });
            if (!student) return res.status(404).json({ message: 'Student record not found' });
            query.studentId = student._id;
        }

        const results = await TestAttempt.find(query)
            .populate('studentId', 'name studentId')
            .populate('testSeriesId', 'title')
            .sort({ createdAt: -1 });
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
