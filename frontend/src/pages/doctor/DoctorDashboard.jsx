import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/api';
import toast, { Toaster } from 'react-hot-toast';
import { Calendar, Clock, Plus, Trash2, Save, LogOut, CheckCircle, XCircle } from 'lucide-react';

const DAYS_OF_WEEK = [
    { value: 'MONDAY', label: 'Pazartesi' },
    { value: 'TUESDAY', label: 'Salı' },
    { value: 'WEDNESDAY', label: 'Çarşamba' },
    { value: 'THURSDAY', label: 'Perşembe' },
    { value: 'FRIDAY', label: 'Cuma' },
    { value: 'SATURDAY', label: 'Cumartesi' },
    { value: 'SUNDAY', label: 'Pazar' }
];

const statusMapper = {
    'PENDING': 'BEKLEMEDE',
    'APPROVED': 'ONAYLANDI',
    'COMPLETED': 'TAMAMLANDI',
    'CANCELLED': 'İPTAL EDİLDİ'
};

const DoctorDashboard = () => {
    const { logout, user } = useAuth();
    const [availabilities, setAvailabilities] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'availabilities'

    useEffect(() => {
        if (user && user.id) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        try {
            const [avRes, apptRes] = await Promise.all([
                api.get(`/doctors/${user.id}/availabilities`),
                api.get(`/appointments/doctor/${user.id}`)
            ]);
            setAvailabilities(avRes.data);
            setAppointments(apptRes.data);
        } catch (error) {
            toast.error("Veriler yüklenemedi!");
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

    const handleStatusChange = async (appt, newStatus) => {
        try {
            await api.patch(`/appointments/${appt.id}/status`, { status: newStatus });
            const updatedAppt = { ...appt, status: newStatus };
            setAppointments(appointments.map(a => a.id === appt.id ? updatedAppt : a));
            toast.success(`Randevu durumu "${statusMapper[newStatus]}" olarak güncellendi!`);
        } catch (error) {
            toast.error("Randevu güncellenirken bir hata oluştu.");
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
                    <button 
                        onClick={() => setActiveTab('appointments')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'appointments' ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Calendar size={18} />
                        Randevularım
                    </button>
                    <button 
                        onClick={() => setActiveTab('availabilities')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'availabilities' ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Clock size={18} />
                        Çalışma Saatlerim
                    </button>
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
                {activeTab === 'availabilities' ? (
                    <>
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
                    </>
                ) : (
                    <>
                        <header className="mb-8 flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Bekleyen Randevularım</h2>
                                <p className="text-slate-500 mt-1">Hastalarınızdan gelen en güncel randevu talepleriniz.</p>
                            </div>
                        </header>
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Calendar size={20} className="text-blue-600" /> Tahsis Edilen Randevular</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-slate-600">
                                    <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-xs border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">Tarih</th>
                                            <th className="px-6 py-4">Saat</th>
                                            <th className="px-6 py-4">Hasta Adı Soyadı</th>
                                            <th className="px-6 py-4">Telefon</th>
                                            <th className="px-6 py-4">Bölüm</th>
                                            <th className="px-6 py-4">Durum</th>
                                            <th className="px-6 py-4 text-center">İşlem</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {appointments.map((appt) => (
                                            <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 font-semibold text-slate-800">{new Date(appt.tarih).toLocaleDateString('tr-TR')}</td>
                                                <td className="px-6 py-4 font-bold text-blue-600">{appt.saat.substring(0, 5)}</td>
                                                <td className="px-6 py-4 font-medium">{appt.hastaAd} {appt.hastaSoyad}</td>
                                                <td className="px-6 py-4 text-slate-500">{appt.telefon}</td>
                                                <td className="px-6 py-4">{appt.bolum}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${appt.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : appt.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : appt.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                                                        {statusMapper[appt.status || 'PENDING']}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {(appt.status === 'PENDING' || !appt.status) && (
                                                            <>
                                                                <button 
                                                                    onClick={() => handleStatusChange(appt, 'APPROVED')}
                                                                    className="p-2 bg-emerald-100 text-emerald-600 hover:bg-emerald-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                                                                    title="Onayla"
                                                                >
                                                                    <CheckCircle size={16} />
                                                                    Onayla
                                                                </button>
                                                                <button 
                                                                    onClick={() => handleStatusChange(appt, 'CANCELLED')}
                                                                    className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                                                                    title="İptal Et"
                                                                >
                                                                    <XCircle size={16} />
                                                                    İptal Et
                                                                </button>
                                                            </>
                                                        )}
                                                        {appt.status === 'APPROVED' && (
                                                            <button 
                                                                onClick={() => handleStatusChange(appt, 'COMPLETED')}
                                                                className="px-3 py-1.5 bg-blue-100 text-blue-600 hover:bg-blue-200 rounded-lg transition-colors text-xs font-bold"
                                                            >
                                                                Tamamlandı İşaretle
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {appointments.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">Henüz size tahsis edilmiş bir randevu bulunmamaktadır.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default DoctorDashboard;
