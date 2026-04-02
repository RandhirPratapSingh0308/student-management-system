import { Fee } from '../models/fee.model.js';
import { Student } from '../models/student.model.js';

export const getFees = async (req, res) => {
    try {
        const fees = await Fee.find().populate({
            path: 'student',
            select: 'name email phone studentId'
        }).sort({ paymentDate: -1 });
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addFee = async (req, res) => {
    try {
        const { student: studentId_obj, amountPaid, paymentDate, paymentMode, remarks } = req.body;

        // Fetch student to get their studentId (e.g., 001)
        const studentInfo = await Student.findById(studentId_obj);
        if (!studentInfo) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Generate receipt number (Sequential 0001, 0002, ...)
        // We find all numeric receipt numbers to avoid duplicates even if formats were mixed before
        const numericFees = await Fee.find({ receiptNumber: { $regex: /^\d+$/ } });
        let nextReceiptNumber = '0001';
        
        if (numericFees.length > 0) {
            const numbers = numericFees.map(f => parseInt(f.receiptNumber, 10));
            const maxNumber = Math.max(...numbers);
            nextReceiptNumber = (maxNumber + 1).toString().padStart(4, '0');
        }

        const fee = await Fee.create({
            student: studentId_obj,
            studentId: studentInfo.studentId,
            amountPaid,
            paymentDate: paymentDate || new Date(),
            paymentMode,
            receiptNumber: nextReceiptNumber,
            remarks
        });

        await fee.populate('student', 'name email phone studentId');
        res.status(201).json(fee);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

