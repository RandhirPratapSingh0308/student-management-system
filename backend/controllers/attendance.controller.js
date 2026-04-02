import { Attendance } from '../models/attendance.model.js';
import mongoose from 'mongoose';

export const getAttendance = async (req, res) => {
    try {
        const { batchId, date } = req.query;

        let query = {};
        if (batchId) query.batch = batchId;
        if (date) {
            const queryDate = new Date(date);
            queryDate.setUTCHours(0, 0, 0, 0);
            query.date = queryDate;
        }

        const attendance = await Attendance.find(query)
            .populate('batch', 'name')
            .populate('presentStudents', 'name');

        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const markAttendance = async (req, res) => {
    try {
        const { batch, date, presentStudents } = req.body;

        // Ensure date is strictly UTC midnight
        const queryDate = new Date(date);
        queryDate.setUTCHours(0, 0, 0, 0);

        // Atomic update or create (upsert)
        const attendance = await Attendance.findOneAndUpdate(
            {
                batch,
                date: queryDate
            },
            {
                $set: { presentStudents }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        ).populate('batch', 'name').populate('presentStudents', 'name');

        res.status(200).json(attendance);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
