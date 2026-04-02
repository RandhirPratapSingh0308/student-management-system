import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/Layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Courses from './pages/Courses';
import Batches from './pages/Batches';
import Fees from './pages/Fees';
import Attendance from './pages/Attendance';
import TestSeries from './pages/TestSeries';
import TestDetails from './pages/TestDetails';
import AssignTest from './pages/AssignTest';
import AttemptTest from './pages/AttemptTest';
import { useAuth } from './context/AuthContext';
import TestResults from './pages/TestResults';

const HomeRedirect = () => {
    const { user } = useAuth();
    if (user?.role === 'student') {
        return <Navigate to="/test-series" replace />;
    }
    return <Navigate to="/dashboard" replace />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<Login />} />

                    <Route element={<ProtectedRoute />}>
                        <Route element={<DashboardLayout />}>
                            <Route path="/" element={<HomeRedirect />} />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/students" element={<Students />} />
                            <Route path="/courses" element={<Courses />} />
                            <Route path="/batches" element={<Batches />} />
                            <Route path="/fees" element={<Fees />} />
                            <Route path="/attendance" element={<Attendance />} />
                            <Route path="/test-series" element={<TestSeries />} />
                            <Route path="/test-series/:id" element={<TestDetails />} />
                            <Route path="/test-series/assign/:id" element={<AssignTest />} />
                            <Route path="/test-series/attempt/:id" element={<AttemptTest />} />
                            <Route path="/test-series/results" element={<TestResults />} />
                        </Route>
                    </Route>
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
