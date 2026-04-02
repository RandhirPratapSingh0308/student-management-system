import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Plus, Trash2, Play, ClipboardList, UserPlus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function TestSeries() {
    const { user } = useAuth();
    const [testSeries, setTestSeries] = useState([]);
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ title: '', description: '', duration: 60 });

    useEffect(() => {
        if (user) {
            fetchTestSeries();
        }
    }, [user]);

    const fetchTestSeries = async () => {
        if (!user) return;
        try {
            const endpoint = user.role === 'admin' ? '/test/series' : '/test/assigned';
            const [seriesRes, resultsRes] = await Promise.all([
                api.get(endpoint),
                user.role === 'student' ? api.get('/test/results') : Promise.resolve({ data: [] })
            ]);
            
            setTestSeries(Array.isArray(seriesRes.data) ? seriesRes.data.filter(s => s !== null) : []);
            setResults(Array.isArray(resultsRes.data) ? resultsRes.data.filter(r => r !== null) : []);
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/test/series', formData);
            toast.success('Test series created');
            setIsModalOpen(false);
            fetchTestSeries();
        } catch (error) {
            toast.error('Failed to create test series');
        }
    };

    const handleDelete = async (id) => {
        if (!id) {
            toast.error('Invalid test series ID');
            return;
        }
        if (!window.confirm('Are you sure you want to delete this test series?')) return;
        try {
            console.log('Attempting to delete test series:', id);
            const response = await api.delete(`/test/series/${id}`);
            console.log('Delete response:', response);
            toast.success('Test series deleted');
            fetchTestSeries();
        } catch (error) {
            console.error('Delete error:', error);
            const errorMsg = error.response?.data?.message || 'Failed to delete test series';
            toast.error(errorMsg);
        }
    };

    if (isLoading || !user) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Test Series</h1>
                {user?.role === 'admin' && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors"
                    >
                        <Plus className="h-5 w-5" />
                        Create New Series
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.isArray(testSeries) && testSeries.map((series) => (
                    series && (
                        <div key={series._id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <ClipboardList className="h-6 w-6 text-primary" />
                            </div>
                            {user?.role === 'admin' && (
                                <div className="flex gap-2">
                                    <button onClick={() => handleDelete(series._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">{series.title}</h3>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{series.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                            <span>{series.totalQuestions} Questions</span>
                            <span>{series.duration} Mins</span>
                        </div>
                        <div className="flex gap-2">
                            {user?.role === 'admin' ? (
                                <>
                                    <Link to={`/test-series/${series._id}`} className="flex-1 bg-gray-50 text-gray-700 py-2 rounded-lg text-center hover:bg-gray-100 transition-colors text-sm font-medium">
                                        Manage Questions
                                    </Link>
                                    <Link to={`/test-series/assign/${series._id}`} className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                                        <UserPlus className="h-5 w-5" />
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link to={`/test-series/attempt/${series._id}`} className="flex-1 bg-primary text-white py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors text-sm font-medium">
                                        <Play className="h-4 w-4" />
                                        {results.some(r => r.testSeriesId?._id === series._id || r.testSeriesId === series._id) ? 'Retake Test' : 'Start Test'}
                                    </Link>
                                    {results.some(r => r.testSeriesId?._id === series._id || r.testSeriesId === series._id) && (
                                        <div className="flex items-center px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-bold">
                                            Attempted
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )
            ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Create Test Series</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Minutes)</label>
                                <input
                                    required
                                    type="number"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                                    value={formData.duration}
                                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium">
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
