import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import toast, { Toaster } from 'react-hot-toast';

const LoginPage = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({...credentials, [e.target.name]: e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Explicitly configuring the payload formats for complete sync with Spring Boot's LoginRequest DTO
            const requestConfig = {
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            
            const payload = {
                email: credentials.username, // Using the input state as 'email' explicitly
                password: credentials.password
            };
            
            const response = await api.post('/auth/login', payload, requestConfig);
            const { token, userId, username, email, role } = response.data;
            
            // Convert single string role to an array for compatibility with the ProtectedRoute logic
            const rolesArray = role ? [role] : [];
            const actualUsername = username || email;
            const userObj = { id: userId, username: actualUsername, email: actualUsername, roles: rolesArray };
            
            login(userObj, token);
            toast.success("Giriş başarılı!");
            
            setTimeout(() => {
                if (rolesArray.includes("ROLE_ADMIN")) {
                    navigate('/admin');
                } else if (rolesArray.includes("ROLE_DOCTOR")) {
                    navigate('/doctor');
                } else {
                    navigate('/');
                }
            }, 1000);
        } catch (error) {
            toast.error("Giriş başarısız. Bilgilerinizi kontrol edip tekrar deneyin.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <Toaster position="top-right" />
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 w-full max-w-md">
                <div className="text-center mb-8">
                    <Link to="/" className="inline-block bg-blue-100 text-blue-700 p-3 rounded-full mb-4 hover:bg-blue-200 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </Link>
                    <h2 className="text-2xl font-bold text-slate-900">Sisteme Giriş Yapın</h2>
                    <p className="text-slate-500 mt-2">Klinik personeli ve yönetim girişi</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">E-posta / Kullanıcı Adı</label>
                        <input type="text" name="username" value={credentials.username} onChange={handleChange} required 
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Şifre</label>
                        <input type="password" name="password" value={credentials.password} onChange={handleChange} required 
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
                    </div>
                    <button type="submit" className="w-full py-4 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition-all shadow-lg transform hover:-translate-y-0.5">
                        Giriş Yap
                    </button>
                    
                    <div className="text-center mt-6">
                        <Link to="/" className="text-sm font-medium text-slate-500 hover:text-blue-700 transition-colors">Ana Sayfaya Dön</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
