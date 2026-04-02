import { Batch } from '../models/batch.model.js';

export const getBatches = async (req, res) => {
    try {
        const batches = await Batch.find().populate('course', 'name');
        res.json(batches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createBatch = async (req, res) => {
    try {
        const { course, name, timings, startDate, teacherName } = req.body;
        const batch = await Batch.create({ course, name, timings, startDate, teacherName });
        await batch.populate('course', 'name');
        res.status(201).json(batch);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteBatch = async (req, res) => {
    try {
        await Batch.findByIdAndDelete(req.params.id);
        res.json({ message: 'Batch removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateBatch = async (req, res) => {
    try {
        const { timings } = req.body;
        const batch = await Batch.findByIdAndUpdate(
            req.params.id,
            { timings },
            { new: true }
        ).populate('course', 'name');

        if (!batch) {
            return res.status(404).json({ message: 'Batch not found' });
        }
        res.json(batch);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
