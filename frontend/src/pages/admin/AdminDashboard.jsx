import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, UserPlus, Calendar as CalendarIcon, DollarSign, LogOut, Edit } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const AdminDashboard = () => {
    const { logout, user } = useAuth();
    const [stats, setStats] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('stats'); // 'stats' | 'doctors'

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, docsRes] = await Promise.all([
                    api.get('/admin/stats'),
                    api.get('/doctors/public')
                ]);
                setStats(statsRes.data);
                setDoctors(docsRes.data);
            } catch (error) {
                console.error("Veriler alınamadı", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Yükleniyor...</div>;

    const handleUpdatePrice = async (doctor) => {
        const newPrice = window.prompt(`${doctor.ad} ${doctor.soyad} için yeni seans ücretini girin (₺):`, doctor.ucret);
        if (newPrice === null || newPrice.trim() === '') return;
        
        const priceNum = parseFloat(newPrice.replace(',', '.'));
        if (isNaN(priceNum) || priceNum <= 0) {
            toast.error("Lütfen sıfırdan büyük geçerli bir ücret girin.");
            return;
        }

        try {
            // Sadece gerekli alanı İngilizce key (`price`) ile yolluyoruz.
            await api.patch(`/doctors/${doctor.id}/details`, { price: priceNum });
            setDoctors(doctors.map(d => d.id === doctor.id ? {...d, ucret: priceNum} : d));
            toast.success("Doktor ücreti başarıyla güncellendi!");
        } catch (error) {
            toast.error("Ücret güncellenirken bir hata oluştu.");
        }
    };

    const chartData = [
        { name: 'Toplam Randevu', value: stats?.totalAppointments || 0 },
        { name: 'Toplam Hasta', value: stats?.totalPatients || 0 },
        { name: 'Aktif Doktor', value: stats?.totalDoctors || 0 }
    ];

    return (
        <div className="min-h-screen bg-slate-100 flex">
            <Toaster position="top-right" />
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-10">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-blue-400">Yönetim Paneli</h1>
                    <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <button 
                        onClick={() => setActiveTab('stats')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'stats' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
                    >
                        <CalendarIcon size={18} />
                        İstatistikler
                    </button>
                    <button 
                        onClick={() => setActiveTab('doctors')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'doctors' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
                    >
                        <Users size={18} />
                        Doktor Yönetimi
                    </button>
                </nav>
                <div className="p-4 border-t border-slate-800">
                    <button onClick={logout} className="flex items-center gap-3 text-red-400 hover:bg-slate-800 w-full px-4 py-3 rounded-lg font-medium transition-colors">
                        <LogOut size={18} />
                        Çıkış Yap
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 ml-64">
                <header className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Genel Bakış</h2>
                        <p className="text-slate-500 mt-1">Kliniğin anlık istatistikleri ve performans özeti</p>
                    </div>
                </header>

                {/* Dynamic Content Area */}
                {activeTab === 'stats' ? (
                    <>
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transform hover:-translate-y-1 transition-transform">
                                <div className="bg-blue-100 p-4 rounded-xl text-blue-600"><CalendarIcon size={24} /></div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Toplam Randevu</p>
                                    <h3 className="text-2xl font-bold text-slate-900">{stats?.totalAppointments || 0}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transform hover:-translate-y-1 transition-transform">
                                <div className="bg-emerald-100 p-4 rounded-xl text-emerald-600"><Users size={24} /></div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Kayıtlı Hasta</p>
                                    <h3 className="text-2xl font-bold text-slate-900">{stats?.totalPatients || 0}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transform hover:-translate-y-1 transition-transform">
                                <div className="bg-purple-100 p-4 rounded-xl text-purple-600"><UserPlus size={24} /></div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Aktif Doktor</p>
                                    <h3 className="text-2xl font-bold text-slate-900">{stats?.totalDoctors || 0}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transform hover:-translate-y-1 transition-transform">
                                <div className="bg-amber-100 p-4 rounded-xl text-amber-600"><DollarSign size={24} /></div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Toplam Ciro</p>
                                    <h3 className="text-2xl font-bold text-slate-900">₺{stats?.totalRevenue || 0}</h3>
                                </div>
                            </div>
                        </div>

                        {/* Charts Area */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">Kapasite Dağılımı</h3>
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dx={-10} />
                                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}} />
                                        <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={60} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Users size={20} className="text-blue-600" /> Sistemdeki Klinik Doktorları</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-600">
                                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-xs border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4">Doktor Adı</th>
                                        <th className="px-6 py-4">E-posta</th>
                                        <th className="px-6 py-4">Uzmanlık</th>
                                        <th className="px-6 py-4">Deneyim (Yıl)</th>
                                        <th className="px-6 py-4">Seans Ücreti</th>
                                        <th className="px-6 py-4 text-center">İşlem</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {doctors.map((doctor) => (
                                        <tr key={doctor.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-slate-800">{doctor.ad} {doctor.soyad}</td>
                                            <td className="px-6 py-4 text-blue-600 font-medium">{doctor.email}</td>
                                            <td className="px-6 py-4"><span className="bg-blue-100 text-blue-700 font-medium rounded-lg px-3 py-1 text-xs">{doctor.uzmanlik}</span></td>
                                            <td className="px-6 py-4 text-center">{doctor.deneyim}</td>
                                            <td className="px-6 py-4 text-emerald-600 font-bold">₺{doctor.ucret}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center">
                                                    <button 
                                                        onClick={() => handleUpdatePrice(doctor)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                                                        title="Ücreti Güncelle"
                                                    >
                                                        <Edit size={16} />
                                                        Ücreti Güncelle
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {doctors.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-8 text-center text-slate-500">Sistemde henüz kayıtlı doktor bulunmamaktadır.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
