import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
    testSeriesId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TestSeries',
        required: true,
    },
    questionText: {
        type: String,
        required: true,
    },
    options: [{
        text: { type: String, required: true },
        isCorrect: { type: Boolean, default: false }
    }],
    explanation: {
        type: String,
    }
}, { timestamps: true });

export const Question = mongoose.model('Question', questionSchema);
