import mongoose from 'mongoose';

const testAttemptSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    testSeriesId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TestSeries',
        required: true,
    },
    answers: [{
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
        selectedOptionIndex: { type: Number },
        isCorrect: { type: Boolean }
    }],
    score: {
        type: Number,
        required: true,
    },
    totalQuestions: {
        type: Number,
        required: true,
    },
    completedAt: {
        type: Date,
        default: Date.now,
    }
}, { timestamps: true });

export const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);
