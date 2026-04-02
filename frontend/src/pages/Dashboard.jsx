import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users, UserPlus, FileText, ClipboardCheck } from 'lucide-react';
import api from '../lib/axios';

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
        <div>
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="h-6 w-6 text-white" />
        </div>
    </div>
);

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalBatches: 0,
        totalCourses: 0,
        totalTestsAttempted: 0
    });

    if (user?.role === 'student') {
        return <Navigate to="/test-series" replace />;
    }

    useEffect(() => {
        // In a real app, this would be a single dedicated endpoint
        const fetchStats = async () => {
            try {
                const [students, batches, courses, results] = await Promise.all([
                    api.get('/students'),
                    api.get('/batches'),
                    api.get('/courses'),
                    api.get('/test/results')
                ]);

                setStats({
                    totalStudents: students.data.length,
                    totalBatches: batches.data.length,
                    totalCourses: courses.data.length,
                    totalTestsAttempted: results.data.length
                });
            } catch (error) {
                console.error('Failed to load stats', error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard Overview</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 hover:cursor-pointer">
                <StatCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon={Users}
                    color="bg-primary"
                />
                <StatCard
                    title="Active Batches"
                    value={stats.totalBatches}
                    icon={UserPlus}
                    color="bg-emerald-500"
                />
                <StatCard
                    title="Total Courses"
                    value={stats.totalCourses}
                    icon={FileText}
                    color="bg-purple-500"
                />
                <StatCard
                    title="Tests Attempted"
                    value={stats.totalTestsAttempted}
                    icon={ClipboardCheck}
                    color="bg-orange-500"
                />
            </div>

            {/* Decorative quick links / mock chart area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 min-h-[300px] flex flex-col justify-center items-center text-gray-400">
                    <p className="text-lg mb-2">Revenue Chart Overview</p>
                    <p className="text-sm">(Coming soon)</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 min-h-[300px] flex flex-col justify-center items-center text-gray-400">
                    <p className="text-lg mb-2">Recent Enrollments</p>
                    <p className="text-sm">(Coming soon)</p>
                </div>
            </div>
        </div>
    );
}
