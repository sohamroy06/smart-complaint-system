import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import StudentPortal from './pages/StudentPortal.jsx';
import TrackComplaint from './pages/TrackComplaint.jsx';
import Login from './pages/Login.jsx';
import TechnicianDashboard from './pages/TechnicianDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function ProtectedRoute({ children, allowedRoles }) {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default function App() {
    return (
        <div style={{ minHeight: '100vh', background: 'var(--surface)' }}>
            <Navbar />
            <main style={{ paddingTop: '72px' }}>
                <Routes>
                    <Route path="/" element={<StudentPortal />} />
                    <Route path="/track" element={<TrackComplaint />} />
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/technician"
                        element={
                            <ProtectedRoute allowedRoles={['TECHNICIAN']}>
                                <TechnicianDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRoles={['ADMIN']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </div>
    );
}
