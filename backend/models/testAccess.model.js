import mongoose from 'mongoose';

const testAccessSchema = new mongoose.Schema({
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
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    assignedAt: {
        type: Date,
        default: Date.now,
    }
}, { timestamps: true });

// Ensure unique assignment
testAccessSchema.index({ studentId: 1, testSeriesId: 1 }, { unique: true });

export const TestAccess = mongoose.model('TestAccess', testAccessSchema);
