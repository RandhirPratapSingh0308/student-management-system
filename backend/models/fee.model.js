import mongoose from 'mongoose';

const feeSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    studentId: {
        type: String, // Readable Student ID (e.g., 001)
        required: true,
    },
    amountPaid: {
        type: Number,
        required: true,
    },
    paymentDate: {
        type: Date,
        default: Date.now,
    },
    paymentMode: {
        type: String, // e.g., 'Cash', 'Card', 'UPI'
        default: 'Cash',
    },
    receiptNumber: {
        type: String,
        required: true,
        unique: true,
    },
    remarks: String,
}, { timestamps: true });

export const Fee = mongoose.model('Fee', feeSchema);
