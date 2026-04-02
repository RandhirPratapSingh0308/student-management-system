import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, XCircle, Clock, Trophy, History } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function TestResults() {
    const { user } = useAuth();
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchResults();
        }
    }, [user]);

    const fetchResults = async () => {
        if (!user) return;
        try {
            const response = await api.get('/test/results');
            const data = Array.isArray(response.data) ? response.data.filter(item => item !== null) : [];
            setResults(data);
        } catch (error) {
            toast.error('Failed to fetch results');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading || !user) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Test Results</h1>

            <div className="grid grid-cols-1 gap-4">
                {results.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-gray-100 shadow-sm">
                        <History className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-600">No records found</h3>
                        <p className="text-gray-400">Complete a test to see results here.</p>
                    </div>
                ) : (
                    results.map((result) => (
                        <div key={result._id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-lg ${
                                    (result.score / result.totalQuestions) >= 0.7 ? 'bg-green-100 text-green-600' : 
                                    (result.score / result.totalQuestions) >= 0.4 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
                                }`}>
                                    <Trophy className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800">{result.testSeriesId?.title}</h3>
                                    {user?.role === 'admin' && (
                                        <p className="text-sm text-gray-500">Student: {result.studentId?.name} ({result.studentId?.studentId})</p>
                                    )}
                                    <p className="text-xs text-gray-400 mt-1">
                                        Attempted on {new Date(result.completedAt).toLocaleDateString()} at {new Date(result.completedAt).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                <div className="text-center">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Score</p>
                                    <p className="text-lg font-bold text-gray-800">{result.score} / {result.totalQuestions}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Accuracy</p>
                                    <p className="text-lg font-bold text-gray-800">
                                        {Math.round((result.score / result.totalQuestions) * 100)}%
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex flex-col items-center">
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                        <span className="text-[10px] font-bold text-green-600 mt-0.5">{result.score}</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <XCircle className="h-5 w-5 text-red-500" />
                                        <span className="text-[10px] font-bold text-red-600 mt-0.5">{result.totalQuestions - result.score}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
