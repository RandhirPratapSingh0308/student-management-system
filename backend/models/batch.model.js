import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true,
    },
    name: {
        type: String, // e.g., 'Morning Batch A'
        required: true,
    },
    timings: {
        type: String, // e.g., '09:00 AM - 11:00 AM'
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    teacherName: {
        type: String,
        required: true,
    },
}, { timestamps: true });

export const Batch = mongoose.model('Batch', batchSchema);
