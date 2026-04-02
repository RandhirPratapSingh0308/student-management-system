import { Course } from '../models/course.model.js';
import { Batch } from '../models/batch.model.js';
import { Student } from '../models/student.model.js';

export const getCourses = async (req, res) => {
    try {
        const courses = await Course.find();
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCourse = async (req, res) => {
    try {
        const { name, duration, totalFees, description } = req.body;
        const course = await Course.create({ name, duration, totalFees, description });
        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteCourse = async (req, res) => {
    try {
        const courseId = req.params.id;

        // Check if any batches are associated with this course
        const batchesCount = await Batch.countDocuments({ course: courseId });
        if (batchesCount > 0) {
            return res.status(400).json({ 
                message: 'Cannot delete course: There are active batches associated with this course.' 
            });
        }

        // Check if any active students are enrolled in this course
        const activeStudentsCount = await Student.countDocuments({ course: courseId, status: 'active' });
        if (activeStudentsCount > 0) {
            return res.status(400).json({ 
                message: 'Cannot delete course: There are active students enrolled in this course.' 
            });
        }

        const deletedCourse = await Course.findByIdAndDelete(courseId);
        if (!deletedCourse) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.json({ message: 'Course removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
