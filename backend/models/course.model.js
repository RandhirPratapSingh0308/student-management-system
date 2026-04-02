import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    duration: {
        type: String, // e.g., '6 Months', '1 Year'
        required: true,
    },
    totalFees: {
        type: Number,
        required: true,
    },
    description: String,
}, { timestamps: true });

export const Course = mongoose.model('Course', courseSchema);
