import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { useParams, Link } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function TestDetails() {
    const { id } = useParams();
    const [questions, setQuestions] = useState([]);
    const [testSeries, setTestSeries] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingQuestionId, setEditingQuestionId] = useState(null);
    const [formData, setFormData] = useState({
        questionText: '',
        options: [
            { text: '', isCorrect: true },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
        ],
        explanation: ''
    });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [questionsRes, seriesRes] = await Promise.all([
                api.get(`/test/questions/${id}`),
                api.get('/test/series') // Find specific series from list
            ]);
            setQuestions(questionsRes.data);
            setTestSeries(seriesRes.data.find(s => s._id === id));
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            questionText: '',
            options: [
                { text: '', isCorrect: true },
                { text: '', isCorrect: false },
                { text: '', isCorrect: false },
                { text: '', isCorrect: false },
            ],
            explanation: ''
        });
        setEditingQuestionId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingQuestionId) {
                await api.put(`/test/questions/${editingQuestionId}`, formData);
                toast.success('Question updated');
            } else {
                await api.post('/test/questions', {
                    testSeriesId: id,
                    ...formData
                });
                toast.success('Question added');
            }
            setIsModalOpen(false);
            resetForm();
            fetchData();
        } catch (error) {
            toast.error(editingQuestionId ? 'Failed to update question' : 'Failed to add question');
        }
    };

    const handleEdit = (question) => {
        setFormData({
            questionText: question.questionText,
            options: question.options,
            explanation: question.explanation || ''
        });
        setEditingQuestionId(question._id);
        setIsModalOpen(true);
    };

    const handleDeleteQuestion = async (questionId) => {
        if (!questionId) {
            toast.error('Invalid question ID');
            return;
        }
        if (!window.confirm('Are you sure you want to delete this question?')) return;
        try {
            console.log('Attempting to delete question:', questionId);
            const response = await api.delete(`/test/questions/${questionId}`);
            console.log('Delete question response:', response);
            toast.success('Question deleted');
            fetchData();
        } catch (error) {
            console.error('Delete question error:', error);
            const errorMsg = error.response?.data?.message || 'Failed to delete question';
            toast.error(errorMsg);
        }
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index].text = value;
        setFormData({ ...formData, options: newOptions });
    };

    const handleSetCorrect = (index) => {
        const newOptions = formData.options.map((opt, i) => ({
            ...opt,
            isCorrect: i === index
        }));
        setFormData({ ...formData, options: newOptions });
    };

    if (isLoading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link to="/test-series" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{testSeries?.title}</h1>
                    <p className="text-gray-500">Manage Questions ({questions.length})</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="ml-auto bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors"
                >
                    <Plus className="h-5 w-5" />
                    Add Question
                </button>
            </div>

            <div className="space-y-4">
                {questions.map((q, qIndex) => (
                    <div key={q._id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-semibold text-gray-800 flex-1 pr-4">Q{qIndex + 1}. {q.questionText}</h3>
                            <div className="flex gap-2">
                                <button onClick={() => handleEdit(q)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                    <Plus className="h-4 w-4 rotate-45" /> {/* Using Plus rotated as placeholder for Edit if Edit2 not in use, actually I'll use text or check Lucide */}
                                </button>
                                <button onClick={() => handleDeleteQuestion(q._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {q.options.map((opt, oIndex) => (
                                <div key={oIndex} className={`p-3 rounded-lg border flex items-center gap-3 ${opt.isCorrect ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-100 text-gray-600'}`}>
                                    {opt.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                                    <span>{opt.text}</span>
                                </div>
                            ))}
                        </div>
                        {q.explanation && (
                            <div className="mt-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
                                <strong>Explanation:</strong> {q.explanation}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">{editingQuestionId ? 'Edit Question' : 'Add New Question'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
                                <textarea
                                    required
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                                    value={formData.questionText}
                                    onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="block text-sm font-medium text-gray-700">Options (Select one correct answer)</label>
                                {formData.options.map((opt, index) => (
                                    <div key={index} className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleSetCorrect(index)}
                                            className={`p-2 rounded-lg transition-colors ${opt.isCorrect ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}
                                        >
                                            <CheckCircle2 className="h-5 w-5" />
                                        </button>
                                        <input
                                            required
                                            type="text"
                                            placeholder={`Option ${index + 1}`}
                                            className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                                            value={opt.text}
                                            onChange={(e) => handleOptionChange(index, e.target.value)}
                                        />
                                    </div>
                                ))}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Explanation (Optional)</label>
                                <textarea
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                                    value={formData.explanation}
                                    onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium">
                                    {editingQuestionId ? 'Update Question' : 'Add Question'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
