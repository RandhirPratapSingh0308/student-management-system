import { useState, useEffect } from 'react';
import { Plus, UserCheck, UserMinus, Search, Edit, Eye, EyeOff } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Students() {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [batches, setBatches] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, student: null });

    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', address: '', course: '', batch: '', password: ''
    });
    const [editingStudent, setEditingStudent] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [visiblePasswords, setVisiblePasswords] = useState({}); // Track visibility per student ID

    const [filteredBatches, setFilteredBatches] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [studentsRes, coursesRes, batchesRes] = await Promise.all([
                api.get('/students'),
                api.get('/courses'),
                api.get('/batches')
            ]);
            setStudents(studentsRes.data);
            setCourses(coursesRes.data);
            setBatches(batchesRes.data);
        } catch (error) {
            toast.error('Failed to load data');
        }
    };

    // Filter batches when course selection changes
    useEffect(() => {
        if (formData.course) {
            setFilteredBatches(batches.filter(b => b.course?._id === formData.course));
        } else {
            setFilteredBatches([]);
        }
    }, [formData.course, batches]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingStudent) {
                await api.put(`/students/${editingStudent._id}`, formData);
                toast.success('Student updated successfully');
            } else {
                await api.post('/students', formData);
                toast.success('Student added successfully');
            }
            setFormData({ name: '', email: '', phone: '', address: '', course: '', batch: '', password: '' });
            setIsModalOpen(false);
            setEditingStudent(null);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingStudent ? 'update' : 'add'} student`);
        }
    };

    const handleEdit = (student) => {
        setEditingStudent(student);
        setFormData({
            name: student.name,
            email: student.email || '',
            phone: student.phone,
            address: student.address || '',
            course: student.course?._id || '',
            batch: student.batch?._id || '',
            password: student.password || ''
        });
        setIsModalOpen(true);
    };

    const handleToggleStatus = (student) => {
        setConfirmModal({ isOpen: true, student });
    };

    const confirmStatusToggle = async () => {
        const student = confirmModal.student;
        const newStatus = student.status === 'active' ? 'inactive' : 'active';
        
        try {
            const res = await api.put(`/students/status/${student._id}`, { status: newStatus });
            // Update local state immediately for better UX
            setStudents(prev => prev.map(s => s._id === student._id ? { ...s, status: res.data.status } : s));
            toast.success(`Student status updated to ${newStatus}`);
            setConfirmModal({ isOpen: false, student: null });
            fetchData(); // Sync everything else
        } catch (error) {
            toast.error('Failed to update student status');
        }
    };

    const toggleTablePassword = (studentId) => {
        setVisiblePasswords(prev => ({
            ...prev,
            [studentId]: !prev[studentId]
        }));
    };

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone.includes(searchTerm) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Students Record</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage admissions, details, and active status</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                        />
                    </div>
                    <button
                        onClick={() => {
                            setEditingStudent(null);
                            setFormData({ name: '', email: '', phone: '', address: '', course: '', batch: '', password: '' });
                            setIsModalOpen(true);
                        }}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors shadow-sm whitespace-nowrap"
                    >
                        <Plus className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">Add Student</span>
                    </button>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">{editingStudent ? 'Edit Student' : 'New Admission'}</h2>
                                <p className="text-sm text-gray-500 mt-1">{editingStudent ? 'Update student profile' : 'Enter student details'}</p>
                            </div>
                        </div>
                        <div className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                                        <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                                        <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                                        <input required type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Password {editingStudent && <span className="text-xs font-normal text-gray-400 font-mono ml-2">(leave blank to keep current)</span>}</label>
                                        <div className="relative">
                                            <input 
                                                required={!editingStudent} 
                                                type={showPassword ? "text" : "password"} 
                                                value={formData.password} 
                                                onChange={e => setFormData({ ...formData, password: e.target.value })} 
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all pr-10" 
                                                placeholder={editingStudent ? "Current password" : "Minimum 6 characters"} 
                                            />
                                            <button 
                                                type="button" 
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-primary transition-colors"
                                            >
                                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Course</label>
                                        <select required value={formData.course} onChange={e => setFormData({ ...formData, course: e.target.value, batch: '' })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white">
                                            <option value="">Select a course</option>
                                            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Batch</label>
                                        <select required value={formData.batch} onChange={e => setFormData({ ...formData, batch: e.target.value })} disabled={!formData.course} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white disabled:bg-gray-50 disabled:text-gray-400">
                                            <option value="">{formData.course ? 'Select a batch' : 'Select a course first'}</option>
                                            {filteredBatches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                                        <textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} rows="2" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"></textarea>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                    <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-sm">
                                        {editingStudent ? 'Update Student' : 'Admit Student'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Status Change Confirmation Modal */}
            {confirmModal.isOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-8 text-center">
                            <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full mb-6 ${
                                confirmModal.student?.status === 'active' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                            }`}>
                                {confirmModal.student?.status === 'active' ? (
                                    <UserMinus className="h-8 w-8" />
                                ) : (
                                    <UserCheck className="h-8 w-8" />
                                )}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Status Change</h3>
                            <p className="text-gray-500">
                                Are you sure you want to change <span className="font-semibold text-gray-900">{confirmModal.student?.name}'s</span> status to 
                                <span className={`mx-1 font-bold ${confirmModal.student?.status === 'active' ? 'text-amber-600' : 'text-emerald-600'}`}>
                                    {confirmModal.student?.status === 'active' ? 'Inactive' : 'Active'}
                                </span>?
                            </p>
                        </div>
                        <div className="bg-gray-50 p-4 px-6 flex flex-col sm:flex-row gap-3 border-t border-gray-100">
                            <button 
                                onClick={() => setConfirmModal({ isOpen: false, student: null })}
                                className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                            >
                                No, Keep it
                            </button>
                            <button 
                                onClick={confirmStatusToggle}
                                className={`flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl shadow-lg transition-all transform active:scale-95 ${
                                    confirmModal.student?.status === 'active' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
                                }`}
                            >
                                Yes, Change Status
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-200">
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-16">ID</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Profile</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Credentials</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Course Info</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fees / Due</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center">
                                            <p className="text-sm font-medium text-gray-900">No students found</p>
                                            <p className="text-sm text-gray-500 mt-1">Try adjusting your search or add a new student.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((student) => (
                                    <tr key={student._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-xs font-bold text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded inline-block">
                                                {student.studentId || '---'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                                    <div className="text-xs text-gray-500">Admitted: {format(new Date(student.admissionDate), 'MMM dd, yyyy')}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900">{student.phone}</div>
                                            <div className="text-xs text-gray-500">{student.email || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-medium text-gray-500">UID:</span>
                                                    <span className="text-xs font-bold text-primary font-mono">{student.studentId}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-medium text-gray-500">Pass:</span>
                                                    <div className="flex items-center gap-1.5 group">
                                                        <span className="text-xs font-mono tracking-widest text-gray-600">
                                                            {visiblePasswords[student._id] 
                                                                ? (student.password || '••••••') 
                                                                : '••••••'}
                                                        </span>
                                                        <button 
                                                            onClick={() => toggleTablePassword(student._id)}
                                                            className="p-0.5 hover:bg-gray-100 rounded transition-colors"
                                                            title={visiblePasswords[student._id] ? "Hide Password" : "Show Password"}
                                                        >
                                                            {visiblePasswords[student._id] 
                                                                ? <EyeOff className="h-3 w-3 text-primary" /> 
                                                                : <Eye className="h-3 w-3 text-gray-300 hover:text-gray-500" />}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900">{student.course?.name || 'Unknown'}</div>
                                            <div className={`text-xs ${!student.batch?.name ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                                                {student.batch?.name || 'Batch Closed'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">
                                                ₹{student.course?.totalFees?.toLocaleString() || 0}
                                            </div>
                                            <div className="text-xs">
                                                <span className="text-emerald-600">Paid: ₹{student.totalPaid?.toLocaleString() || 0}</span>
                                                <span className="mx-1 text-gray-300">|</span>
                                                <span className="text-red-600 font-medium">Due: ₹{student.dueAmount?.toLocaleString() || 0}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${student.status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                                                student.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => handleEdit(student)}
                                                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                                                    title="Edit Student"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleToggleStatus(student)} 
                                                    className={`p-2 rounded-lg transition-colors ${
                                                        student.status === 'active' 
                                                        ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50' 
                                                        : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'
                                                    }`}
                                                    title={student.status === 'active' ? 'Deactivate' : 'Activate'}
                                                >
                                                    {student.status === 'active' ? (
                                                        <UserMinus className="h-4 w-4" />
                                                    ) : (
                                                        <UserCheck className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
