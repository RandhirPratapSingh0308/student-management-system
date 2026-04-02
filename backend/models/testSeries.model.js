import mongoose from 'mongoose';

const testSeriesSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    duration: {
        type: Number, // duration in minutes
        default: 60,
    },
    totalQuestions: {
        type: Number,
        default: 0,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    }
}, { timestamps: true });

export const TestSeries = mongoose.model('TestSeries', testSeriesSchema);
