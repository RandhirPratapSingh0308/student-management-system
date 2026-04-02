import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Timer, Send, ArrowRight, ArrowLeft } from 'lucide-react';

export default function AttemptTest() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [questions, setQuestions] = useState([]);
    const [testSeries, setTestSeries] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({}); // { questionId: selectedIndex }
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0); // seconds

    useEffect(() => {
        fetchData();
    }, [id]);

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
            return () => clearInterval(timer);
        } else if (timeLeft === 0 && !isLoading && questions.length > 0) {
            handleSubmit();
        }
    }, [timeLeft, isLoading]);

    const fetchData = async () => {
        try {
            const [questionsRes, seriesRes] = await Promise.all([
                api.get(`/test/questions/${id}`),
                api.get('/test/series')
            ]);
            setQuestions(questionsRes.data);
            const series = seriesRes.data.find(s => s._id === id);
            setTestSeries(series);
            setTimeLeft((series?.duration || 60) * 60);
        } catch (error) {
            toast.error('Failed to start test');
            navigate('/test-series');
        } finally {
            setIsLoading(false);
        }
    };

    const handleOptionSelect = (questionId, index) => {
        setAnswers({ ...answers, [questionId]: index });
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const submission = Object.entries(answers).map(([questionId, selectedOptionIndex]) => ({
                questionId,
                selectedOptionIndex
            }));

            // Include skipped questions as null or handle in backend
            questions.forEach(q => {
                const alreadyIncluded = submission.some(s => s.questionId === q._id);
                if (!alreadyIncluded) {
                    submission.push({ questionId: q._id, selectedOptionIndex: null });
                }
            });

            console.log('Finalizing submission...', submission);

            const response = await api.post('/test/submit', {
                testSeriesId: id,
                answers: submission
            });

            console.log('Submission saved successfully:', response.data);
            toast.success('Test submitted successfully!');
            // Force a slight delay or use replace to ensure navigation triggers
            setTimeout(() => {
                navigate('/test-series/results', { replace: true });
            }, 500);
        } catch (error) {
            console.error('Submission error:', error);
            const errorMsg = error.response?.data?.message || 'Failed to submit test';
            toast.error(errorMsg);
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
                    <h1 className="font-bold text-gray-800 line-clamp-1">{testSeries?.title}</h1>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-mono font-medium">
                            <Timer className="h-4 w-4" />
                            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                        </div>
                        <button
                            disabled={isSubmitting}
                            onClick={() => setShowConfirm(true)}
                            className="bg-primary text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            <Send className="h-4 w-4" />
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Question Card */}
            <div className="max-w-3xl mx-auto px-4 mt-8">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <div className="mb-6 flex justify-between items-center text-sm text-gray-500 font-medium">
                        <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                        <span>{Object.keys(answers).length} Attempted</span>
                    </div>

                    <h2 className="text-xl font-medium text-gray-900 mb-8 leading-relaxed">
                        {currentQuestion.questionText}
                    </h2>

                    <div className="space-y-4">
                        {currentQuestion.options.map((option, index) => (
                            <button
                                key={index}
                                onClick={() => handleOptionSelect(currentQuestion._id, index)}
                                className={`w-full p-4 rounded-xl border text-left transition-all duration-200 flex items-center gap-4 ${
                                    answers[currentQuestion._id] === index
                                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                        : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                    answers[currentQuestion._id] === index
                                        ? 'border-primary text-primary'
                                        : 'border-gray-300 text-transparent'
                                }`}>
                                    <div className="h-2.5 w-2.5 rounded-full bg-current"></div>
                                </div>
                                <span className={`font-medium ${
                                    answers[currentQuestion._id] === index ? 'text-primary' : 'text-gray-700'
                                }`}>
                                    {option.text}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="mt-8 flex justify-between items-center">
                    <button
                        disabled={currentQuestionIndex === 0}
                        onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                        className="p-3 rounded-full hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                    
                    <div className="flex gap-2">
                        {questions.map((_, idx) => (
                            <div
                                key={idx}
                                className={`h-1.5 w-4 rounded-full transition-all duration-300 ${
                                    idx === currentQuestionIndex ? 'bg-primary w-8' : 
                                    answers[questions[idx]._id] !== undefined ? 'bg-green-500' : 'bg-gray-200'
                                }`}
                            />
                        ))}
                    </div>

                    <button
                        disabled={currentQuestionIndex === questions.length - 1}
                        onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                        className="p-3 rounded-full hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                    >
                        <ArrowRight className="h-6 w-6" />
                    </button>
                </div>
            </div>
            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-200">
                        <div className="text-center mb-6">
                            <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                                <Send className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Finish Test?</h3>
                            <p className="text-gray-500 mt-2">
                                Are you sure you want to submit your answers? You cannot change them after submission.
                            </p>
                            <div className="mt-4 flex justify-center gap-4 text-sm font-medium">
                                <div className="px-3 py-1 bg-gray-100 rounded-lg text-gray-600">
                                    {Object.keys(answers).length} Attempted
                                </div>
                                <div className="px-3 py-1 bg-gray-100 rounded-lg text-gray-600">
                                    {questions.length - Object.keys(answers).length} Skipped
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition-colors"
                            >
                                Continue Test
                            </button>
                            <button
                                onClick={() => {
                                    setShowConfirm(false);
                                    handleSubmit();
                                }}
                                className="flex-1 px-4 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                            >
                                Yes, Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
