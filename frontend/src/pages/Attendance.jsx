import { useState, useEffect } from 'react';
import { Save, Calendar as CalendarIcon, Users, History, ClipboardCheck, Eye } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Attendance() {
    const [activeTab, setActiveTab] = useState('mark'); // 'mark' or 'records'
    const [batches, setBatches] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedBatch, setSelectedBatch] = useState('');
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [presentMap, setPresentMap] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    useEffect(() => {
        fetchBatches();
    }, []);

    useEffect(() => {
        if (selectedBatch) {
            if (activeTab === 'mark' && selectedDate) {
                loadAttendanceForMarking();
            } else if (activeTab === 'records') {
                fetchAttendanceRecords();
            }
        }
    }, [selectedBatch, selectedDate, activeTab]);

    const fetchBatches = async () => {
        try {
            const { data } = await api.get('/batches');
            setBatches(data);
        } catch (error) {
            toast.error('Failed to load batches');
        }
    };

    const loadAttendanceForMarking = async () => {
        setIsLoading(true);
        setPresentMap({}); // Clear map to avoid showing stale data
        try {
            // Get all students for this batch first
            const studentsRes = await api.get('/students');
            const batchStudents = studentsRes.data.filter(s => s.batch?._id === selectedBatch);
            setStudents(batchStudents);

            // Get existing attendance record for the date
            const { data: records } = await api.get(
                `/attendance?batchId=${selectedBatch}&date=${selectedDate}`
            );

            const record = records[0];
            const initialMap = {};

            batchStudents.forEach(student => {
                if (record) {
                    // Check if student ID exists in the presentStudents array (handles both string and object)
                    initialMap[student._id] = record.presentStudents.some(
                        p => (p._id || p) === student._id
                    );
                } else {
                    initialMap[student._id] = false;
                }
            });

            setPresentMap(initialMap);
        } catch (error) {
            toast.error('Failed to load attendance records');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAttendanceRecords = async () => {
        setIsLoading(true);
        try {
            // Ensure students are loaded for the modal to work correctly
            const studentsRes = await api.get('/students');
            const batchStudents = studentsRes.data.filter(s => s.batch?._id === selectedBatch);
            setStudents(batchStudents);

            const { data } = await api.get(`/attendance?batchId=${selectedBatch}`);
            const sortedData = data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setAttendanceRecords(sortedData);
        } catch (error) {
            toast.error('Failed to fetch attendance history');
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle = (studentId) => {
        setPresentMap(prev => ({
            ...prev,
            [studentId]: !prev[studentId]
        }));
    };

    const markAll = (status) => {
        const newMap = {};
        students.forEach(s => {
            newMap[s._id] = status;
        });
        setPresentMap(newMap);
    };

    const handleSave = async () => {
        if (!selectedBatch) return;
        setIsSaving(true);
        const presentStudents = Object.keys(presentMap).filter(id => presentMap[id]);

        try {
            await api.post('/attendance', {
                batch: selectedBatch,
                date: selectedDate,
                presentStudents
            });
            toast.success('Attendance saved successfully');
            if (activeTab === 'records') fetchAttendanceRecords();
        } catch (error) {
            toast.error('Failed to save attendance');
        } finally {
            setIsSaving(false);
        }
    };

    const openRecordDetails = (record) => {
        setSelectedRecord(record);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            {/* Modal for Student List Details */}
            {isModalOpen && selectedRecord && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Attendance List</h3>
                                <p className="text-sm text-gray-500 mt-0.5">{format(new Date(selectedRecord.date), 'PPPP')}</p>
                            </div>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                            >
                                <Users className="h-6 w-6" />
                            </button>
                        </div>
                        
                        <div className="overflow-y-auto p-4 space-y-3">
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                                    <div className="text-xs text-emerald-600 font-semibold uppercase">Present</div>
                                    <div className="text-2xl font-bold text-emerald-700">{selectedRecord.presentStudents.length}</div>
                                </div>
                                <div className="bg-red-50 p-3 rounded-xl border border-red-100">
                                    <div className="text-xs text-red-600 font-semibold uppercase">Absent</div>
                                    <div className="text-2xl font-bold text-red-700">{students.length - selectedRecord.presentStudents.length}</div>
                                </div>
                            </div>
                            
                            <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                                {students.map((student) => {
                                    const isPresent = selectedRecord.presentStudents.some(
                                        p => p._id === student._id || p === student._id
                                    );
                                    return (
                                        <div key={student._id} className="flex items-center justify-between p-3 bg-white">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium text-xs">
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-sm font-medium text-gray-900">{student.name}</span>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                                isPresent ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                                {isPresent ? 'PRESENT' : 'ABSENT'}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        
                        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-6 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-md"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Attendance Management</h1>
                    <p className="text-sm text-gray-500 mt-1">Track and review student presence</p>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex border-b border-gray-200 mt-2">
                <button
                    onClick={() => setActiveTab('mark')}
                    className={`px-6 py-3 text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'mark'
                        ? 'border-b-2 border-primary text-primary bg-primary/5'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    <ClipboardCheck className="h-4 w-4" />
                    Mark Attendance
                </button>
                <button
                    onClick={() => setActiveTab('records')}
                    className={`px-6 py-3 text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'records'
                        ? 'border-b-2 border-primary text-primary bg-primary/5'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    <History className="h-4 w-4" />
                    Attendance Records
                </button>
            </div>

            {/* Content Area */}
            <div className="space-y-6">
                {/* Batch Selector - Shared by both tabs */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                    <div className={`grid grid-cols-1 ${activeTab === 'mark' ? 'md:grid-cols-2' : ''} gap-6`}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Select Batch</label>
                            <select
                                value={selectedBatch}
                                onChange={e => setSelectedBatch(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white"
                            >
                                <option value="">Choose a batch...</option>
                                {batches.map(b => (
                                    <option key={b._id} value={b._id}>{b.name} ({b.timings})</option>
                                ))}
                            </select>
                        </div>
                        {activeTab === 'mark' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <CalendarIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={e => setSelectedDate(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-gray-900"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {activeTab === 'mark' ? (
                    /* Mark Attendance Tab */
                    <>
                        {selectedBatch && !isLoading && students.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden fade-in animate-in">
                                <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50">
                                    <div className="flex items-center gap-2">
                                        <Users className="h-5 w-5 text-primary" />
                                        <h3 className="font-semibold text-gray-900">Class Roster ({students.length} students)</h3>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            onClick={() => markAll(true)}
                                            className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                                        >
                                            Mark All Present
                                        </button>
                                        <button
                                            onClick={() => markAll(false)}
                                            className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                                        >
                                            Mark All Absent
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            disabled={isSaving}
                                            className="ml-auto bg-primary hover:bg-primary/90 text-white px-4 py-1.5 rounded-md text-sm font-medium flex items-center transition-colors shadow-sm ml-2 disabled:opacity-50"
                                        >
                                            <Save className={`h-4 w-4 mr-2 ${isSaving ? 'animate-spin' : ''}`} />
                                            {isSaving ? 'Saving...' : 'Save Records'}
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left whitespace-nowrap">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white">Student Name</th>
                                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {students.map((student) => (
                                                <tr key={student._id} className={`transition-colors ${presentMap[student._id] ? 'bg-emerald-50/20' : 'bg-red-50/20'}`}>
                                                    <td className="px-6 py-3">
                                                        <div className="flex items-center">
                                                            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium text-sm mr-3">
                                                                {student.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span className="text-sm font-medium text-gray-900">{student.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3 text-right">
                                                        <button
                                                            onClick={() => handleToggle(student._id)}
                                                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${presentMap[student._id] ? 'bg-emerald-500' : 'bg-red-500'}`}
                                                            role="switch"
                                                            aria-checked={presentMap[student._id]}
                                                        >
                                                            <span
                                                                aria-hidden="true"
                                                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${presentMap[student._id] ? 'translate-x-5' : 'translate-x-0'}`}
                                                            />
                                                        </button>
                                                        <div className={`text-xs mt-1 font-medium ${presentMap[student._id] ? 'text-emerald-600' : 'text-red-600'}`}>
                                                            {presentMap[student._id] ? 'Present' : 'Absent'}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedBatch && !isLoading && students.length === 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center fade-in animate-in">
                                <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900">No students enrolled</h3>
                                <p className="text-sm text-gray-500 mt-1">There are no students currently assigned to this batch.</p>
                            </div>
                        )}

                        {!selectedBatch && (
                            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                                <CalendarIcon className="h-10 w-10 text-gray-300 mb-2" />
                                <p className="text-sm font-medium text-gray-500">Select a batch to start taking attendance</p>
                            </div>
                        )}
                    </>
                ) : (
                    /* Attendance Records Tab */
                    <>
                        {selectedBatch && !isLoading && attendanceRecords.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden fade-in animate-in">
                                <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                                    <div className="flex items-center gap-2">
                                        <History className="h-5 w-5 text-primary" />
                                        <h3 className="font-semibold text-gray-900">Attendance History</h3>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left whitespace-nowrap">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white">Date</th>
                                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white">Status Summary</th>
                                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white">Attendance List</th>
                                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {attendanceRecords.map((record) => (
                                                <tr key={record._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <span className="text-sm font-medium text-gray-900">{format(new Date(record.date), 'PPPP')}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 w-fit">
                                                                {record.presentStudents.length} Present
                                                            </span>
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 w-fit">
                                                                {students.length - record.presentStudents.length} Absent
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <button
                                                            onClick={() => openRecordDetails(record)}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-all shadow-sm border border-gray-200"
                                                        >
                                                            <Users className="h-3.5 w-3.5" />
                                                            View List
                                                        </button>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button
                                                            onClick={() => {
                                                                // Safely extract YYYY-MM-DD from the ISO string
                                                                const recordDate = record.date.split('T')[0];
                                                                setSelectedDate(recordDate);
                                                                setActiveTab('mark');
                                                            }}
                                                            className="text-primary hover:text-primary/80 font-bold text-sm flex items-center justify-end ml-auto gap-1 group"
                                                        >
                                                            <Eye className="h-4 w-4 transition-transform group-hover:scale-110" />
                                                            Edit
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedBatch && !isLoading && attendanceRecords.length === 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center fade-in animate-in">
                                <History className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900">No records found</h3>
                                <p className="text-sm text-gray-500 mt-1">There is no attendance history for this batch.</p>
                            </div>
                        )}

                        {!selectedBatch && (
                            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                                <History className="h-10 w-10 text-gray-300 mb-2" />
                                <p className="text-sm font-medium text-gray-500">Select a batch to view attendance history</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
