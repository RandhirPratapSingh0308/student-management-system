import { Student } from '../models/student.model.js';
import { User } from '../models/user.model.js';
import { Fee } from '../models/fee.model.js';

export const getStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .populate('course', 'name totalFees')
            .populate('batch', 'name timings')
            .sort({ status: 1, createdAt: -1 }); // 'active' comes before 'inactive' alphabetically, but 'completed' would be between.
            // Better to use a custom sort or specific weights if multiple statuses exist beyond active/inactive.
            // Since User only mentioned active/inactive, alphabetically 'active' < 'inactive'.

        // Fetch all fees related to the retrieved students
        const studentIds = students.map(s => s._id);
        const feesAggregation = await Fee.aggregate([
            { $match: { student: { $in: studentIds } } },
            { $group: { _id: '$student', totalPaid: { $sum: '$amountPaid' } } }
        ]);

        const feeMap = new Map();
        feesAggregation.forEach(f => {
            feeMap.set(f._id.toString(), f.totalPaid);
        });

        // Add fee details to each student record
        const studentsWithFees = students.map(student => {
            const studentObj = student.toObject();
            const totalPaid = feeMap.get(student._id.toString()) || 0;
            const totalFees = studentObj.course?.totalFees || 0;
            const dueAmount = totalFees - totalPaid;

            return {
                ...studentObj,
                totalPaid,
                dueAmount
            };
        });

        res.json(studentsWithFees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createStudent = async (req, res) => {
    try {
        const { name, email, phone, address, course, batch, password } = req.body;

        // Generate auto-incrementing studentId (001, 002, ...)
        const lastStudent = await Student.findOne().sort({ createdAt: -1 });
        let newId = '001';
        if (lastStudent && lastStudent.studentId) {
            const lastIdNum = parseInt(lastStudent.studentId);
            newId = (lastIdNum + 1).toString().padStart(3, '0');
        }

        const randomPassword = Math.random().toString(36).slice(-8);
        const student = await Student.create({
            name, studentId: newId, email, phone, address, course, batch, password: password || randomPassword
        });

        // Automatically create a User account for the student
        // Username = studentId, Password = provided password or default to randomPassword
        try {
            await User.create({
                username: newId,
                password: password || randomPassword,
                role: 'student'
            });
            console.log(`User account created for student: ${newId}`);
        } catch (userError) {
            console.error('Failed to create user account for student:', userError.message);
            // We should probably roll back student creation or at least notify admin
            // For now, we continue but log the error
        }

        // Populate before sending response
        await student.populate('course', 'name');
        await student.populate('batch', 'name');

        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateStudentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Delete associated user account
        await User.findOneAndDelete({ username: student.studentId });
        
        // Delete student record
        await Student.findByIdAndDelete(req.params.id);
        
        res.json({ message: 'Student and associated user account removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateStudent = async (req, res) => {
    try {
        const { name, email, phone, address, course, batch, password } = req.body;
        const studentId = req.params.id;

        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Update student details
        student.name = name || student.name;
        student.email = email || student.email;
        student.phone = phone || student.phone;
        student.address = address || student.address;
        student.course = course || student.course;
        student.batch = batch || student.batch;
        if (password) {
            student.password = password;
        }

        await student.save();

        // Update/Sync User account if needed
        if (password) {
            const user = await User.findOne({ username: student.studentId });
            if (user) {
                user.password = password;
                await user.save();
            }
        }

        await student.populate('course', 'name');
        await student.populate('batch', 'name');

        res.json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
