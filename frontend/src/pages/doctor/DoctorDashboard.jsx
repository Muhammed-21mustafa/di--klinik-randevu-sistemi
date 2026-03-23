import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/api';
import toast, { Toaster } from 'react-hot-toast';
import { Calendar, Clock, Plus, Trash2, Save, LogOut } from 'lucide-react';

const DAYS_OF_WEEK = [
    { value: 'MONDAY', label: 'Pazartesi' },
    { value: 'TUESDAY', label: 'Salı' },
    { value: 'WEDNESDAY', label: 'Çarşamba' },
    { value: 'THURSDAY', label: 'Perşembe' },
    { value: 'FRIDAY', label: 'Cuma' },
    { value: 'SATURDAY', label: 'Cumartesi' },
    { value: 'SUNDAY', label: 'Pazar' }
];

const DoctorDashboard = () => {
    const { logout, user } = useAuth();
    const [availabilities, setAvailabilities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user && user.id) {
            fetchAvailabilities();
        }
    }, [user]);

    const fetchAvailabilities = async () => {
        try {
            const response = await api.get(`/doctors/${user.id}/availabilities`);
            setAvailabilities(response.data);
        } catch (error) {
            toast.error("Müsaitlik saatleri yüklenemedi!");
        } finally {
            setLoading(false);
        }
    };

    const addSlot = () => {
        setAvailabilities([
            ...availabilities,
            { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00' }
        ]);
    };

    const removeSlot = (index) => {
        const newSlots = [...availabilities];
        newSlots.splice(index, 1);
        setAvailabilities(newSlots);
    };

    const handleSlotChange = (index, field, value) => {
        const newSlots = [...availabilities];
        newSlots[index][field] = value;
        setAvailabilities(newSlots);
    };

    const saveChanges = async () => {
        try {
            await api.post(`/doctors/${user.id}/availabilities`, availabilities);
            toast.success("Çalışma saatleri başarıyla kaydedildi!");
        } catch (error) {
            toast.error("Hata oluştu. Lütfen tekrar deneyin.");
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Yükleniyor...</div>;

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <Toaster position="top-right" />
            
            {/* Sidebar */}
            <aside className="w-64 bg-white text-slate-800 flex flex-col fixed h-full z-10 border-r border-slate-200">
                <div className="p-6 border-b border-slate-100">
                    <h1 className="text-xl font-bold text-blue-700">Doktor Paneli</h1>
                    <p className="text-xs text-slate-500 mt-1">{user?.email}</p>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <a href="#" className="flex items-center gap-3 text-slate-600 hover:bg-slate-50 px-4 py-3 rounded-lg font-medium transition-colors">
                        <Calendar size={18} />
                        Randevularım
                    </a>
                    <a href="#" className="flex items-center gap-3 bg-blue-50 text-blue-700 px-4 py-3 rounded-lg font-medium shadow-sm border border-blue-100">
                        <Clock size={18} />
                        Çalışma Saatlerim
                    </a>
                </nav>
                <div className="p-4 border-t border-slate-100">
                    <button onClick={logout} className="flex items-center gap-3 text-red-500 hover:bg-red-50 w-full px-4 py-3 rounded-lg font-medium transition-colors">
                        <LogOut size={18} />
                        Çıkış Yap
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 ml-64">
                <header className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Çalışma Planı (Müsaitlik)</h2>
                        <p className="text-slate-500 mt-1">Hastaların randevu alabileceği açık olduğunuz gün ve saatleri belirleyin.</p>
                    </div>
                    <button 
                        onClick={saveChanges}
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 transform hover:-translate-y-0.5"
                    >
                        <Save size={18} />
                        Değişiklikleri Kaydet
                    </button>
                </header>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="text-lg font-bold text-slate-800">Saat Blokları</h3>
                        <button 
                            onClick={addSlot}
                            className="flex items-center gap-2 text-blue-600 bg-blue-100 hover:bg-blue-200 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                        >
                            <Plus size={16} />
                            Saat Bloğu Ekle
                        </button>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        {availabilities.length === 0 ? (
                            <div className="text-center py-10 text-slate-400">
                                <Clock size={48} className="mx-auto mb-4 opacity-20" />
                                <p>Henüz tanımlanmış bir çalışma saatiniz bulunmuyor.</p>
                                <p className="text-sm mt-1">"Saat Bloğu Ekle" butonunu kullanarak müsaitlik oluşturabilirsiniz.</p>
                            </div>
                        ) : (
                            availabilities.map((slot, index) => (
                                <div key={index} className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 transition-all hover:border-blue-200 hover:shadow-sm">
                                    <div className="w-1/3">
                                        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Gün</label>
                                        <select 
                                            value={slot.dayOfWeek}
                                            onChange={(e) => handleSlotChange(index, 'dayOfWeek', e.target.value)}
                                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            {DAYS_OF_WEEK.map(day => (
                                                <option key={day.value} value={day.value}>{day.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-1/4">
                                        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Başlangıç</label>
                                        <input 
                                            type="time" 
                                            value={slot.startTime}
                                            onChange={(e) => handleSlotChange(index, 'startTime', e.target.value)}
                                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                        />
                                    </div>
                                    <div className="w-1/4">
                                        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Bitiş</label>
                                        <input 
                                            type="time" 
                                            value={slot.endTime}
                                            onChange={(e) => handleSlotChange(index, 'endTime', e.target.value)}
                                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                        />
                                    </div>
                                    <div className="w-auto flex items-end pt-5">
                                        <button 
                                            onClick={() => removeSlot(index)}
                                            className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Sil"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DoctorDashboard;
