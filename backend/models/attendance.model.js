import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
    batch: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Batch',
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    presentStudents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
    }],
}, { timestamps: true });

// Ensure one attendance record per batch per day
attendanceSchema.index({ batch: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
