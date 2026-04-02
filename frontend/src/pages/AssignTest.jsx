import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, UserPlus, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AssignTest() {
    const { id } = useParams();
    const [students, setStudents] = useState([]);
    const [testSeries, setTestSeries] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [studentsRes, seriesRes, assignmentsRes] = await Promise.all([
                api.get('/students'),
                api.get('/test/series'),
                api.get(`/test/assignments/${id}`)
            ]);
            setStudents(studentsRes.data);
            setTestSeries(seriesRes.data.find(s => s._id === id));
            setAssignments(assignmentsRes.data);
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAssign = async (studentId) => {
        try {
            await api.post('/test/assign', {
                studentId,
                testSeriesId: id
            });
            toast.success('Test assigned successfully');
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Assignment failed (maybe already assigned)');
        }
    };

    const filteredStudents = students.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link to="/test-series" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Assign Test</h1>
                    <p className="text-gray-500">Assignment for: {testSeries?.title}</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <input
                    type="text"
                    placeholder="Search by student name or ID..."
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none mb-6"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="pb-4 font-semibold text-gray-600">Student ID</th>
                                <th className="pb-4 font-semibold text-gray-600">Name</th>
                                <th className="pb-4 font-semibold text-gray-600">Phone</th>
                                <th className="pb-4 text-right font-semibold text-gray-600">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredStudents.map((student) => {
                                const isAssigned = assignments.some(a => a.studentId === student._id);
                                return (
                                    <tr key={student._id}>
                                        <td className="py-4 text-gray-700">{student.studentId}</td>
                                        <td className="py-4 font-medium text-gray-800">{student.name}</td>
                                        <td className="py-4 text-gray-600">{student.phone}</td>
                                        <td className="py-4 text-right">
                                            {isAssigned ? (
                                                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-bold">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                    Assigned
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleAssign(student._id)}
                                                    className="bg-primary/10 text-primary px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors inline-flex items-center gap-2"
                                                >
                                                    <UserPlus className="h-4 w-4" />
                                                    Assign
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
