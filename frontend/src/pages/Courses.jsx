import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, AlertTriangle } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState(null);
    const [formData, setFormData] = useState({ name: '', duration: '', totalFees: '', description: '' });

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses');
            setCourses(data);
        } catch (error) {
            toast.error('Failed to load courses');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/courses', formData);
            toast.success('Course added successfully');
            setFormData({ name: '', duration: '', totalFees: '', description: '' });
            setIsModalOpen(false);
            fetchCourses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add course');
        }
    };

    const handleDelete = (course) => {
        setCourseToDelete(course);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!courseToDelete) return;
        try {
            await api.delete(`/courses/${courseToDelete._id}`);
            toast.success('Course deleted successfully');
            setIsDeleteModalOpen(false);
            setCourseToDelete(null);
            fetchCourses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete course');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Courses</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage all available courses and fees</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Course
                </button>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md animate-in fade-in zoom-in-95">
                        <h2 className="text-lg font-bold mb-4">Add New Course</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                                <input required type="text" placeholder="e.g., 6 Months" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Total Fees</label>
                                <input required type="number" value={formData.totalFees} onChange={e => setFormData({ ...formData, totalFees: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"></textarea>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors">Cancel</button>
                                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-md transition-colors">Save Course</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Course Name</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Duration</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Total Fees</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-900">Description</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {courses.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No courses found. Add a new course to get started.</td>
                                </tr>
                            ) : (
                                courses.map((course) => (
                                    <tr key={course._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{course.name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{course.duration}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">₹{course.totalFees}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{course.description || '-'}</td>
                                        <td className="px-6 py-4 text-sm text-right space-x-2 flex justify-end">
                                            <button onClick={() => handleDelete(course)} className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors" title="Delete">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-8 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 mb-6">
                                <AlertTriangle className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Deletion</h3>
                            <p className="text-gray-500">
                                Are you sure you want to delete the course <span className="font-semibold text-gray-900">"{courseToDelete?.name}"</span>? 
                                This action cannot be undone and will fail if there are active students or batches.
                            </p>
                        </div>
                        <div className="bg-gray-50 p-4 px-6 flex flex-col sm:flex-row gap-3 border-t border-gray-100">
                            <button 
                                onClick={() => { setIsDeleteModalOpen(false); setCourseToDelete(null); }}
                                className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmDelete}
                                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl shadow-lg hover:bg-red-700 transition-all transform active:scale-95"
                            >
                                Delete Course
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
