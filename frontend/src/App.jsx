import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';

const ProtectedRoute = ({ children, requiredRole }) => {
    const { user, isAuthenticated, loading } = useAuth();
    
    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Yükleniyor...</div>;
    
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    
    if (requiredRole && (!user?.roles || !user.roles.includes(requiredRole))) {
        return <Navigate to="/" replace />; // Unauthorized
    }
    
    return children;
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/admin/*" element={
                <ProtectedRoute requiredRole="ROLE_ADMIN">
                    <AdminDashboard />
                </ProtectedRoute>
            } />
            
            <Route path="/doctor/*" element={
                <ProtectedRoute requiredRole="ROLE_DOCTOR">
                    <DoctorDashboard />
                </ProtectedRoute>
            } />
        </Routes>
    );
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
