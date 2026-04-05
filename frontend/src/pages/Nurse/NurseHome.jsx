import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { Stethoscope, Clipboard, Save, CheckCircle, User, Clock, Activity, Search } from 'lucide-react';

const NurseHome = () => {
    const [appointments, setAppointments] = useState([]);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [vitals, setVitals] = useState({ bp: '', pulse: '', temperature: '', weight: '', nurse_notes: '' });
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAppts = appointments.filter(a => a.patient_name.toLowerCase().includes(searchTerm.toLowerCase()));

    useEffect(() => {
        fetchAppointments();
        const interval = setInterval(fetchAppointments, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await api.get('http://localhost:5000/api/patients');
            setAppointments(res.data.filter(a => a.status === 'Scheduled'));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSaveVitals = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/nurse/vitals', {
                appointment_id: selectedAppt.id,
                ...vitals
            });
            setSelectedAppt(null);
            setVitals({ bp: '', pulse: '', temperature: '', weight: '', nurse_notes: '' });
            fetchAppointments();
            alert('Vitals saved and patient moved to Doctor queue.');
        } catch (err) {
            alert('Error saving vitals');
        }
        setLoading(false);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)] overflow-hidden">
            {/* Waiting List */}
            <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b bg-gray-50/50">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <Stethoscope className="text-blue-600" size={24} />
                            <h2 className="text-lg font-bold text-gray-800 tracking-tight">Waiting List</h2>
                        </div>
                        <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">{filteredAppts.length} Patients</span>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                        <input
                            type="text"
                            placeholder="Find Patient..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl text-xs font-bold focus:ring-4 focus:ring-blue-50 transition-all outline-none text-slate-700"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                    {appointments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                            <Clock size={48} className="opacity-20 mb-4" />
                            <p className="text-sm italic font-medium">Clear Queue</p>
                        </div>
                    ) : (
                        appointments.map((appt) => (
                            <div
                                key={appt.id}
                                onClick={() => setSelectedAppt(appt)}
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex justify-between items-center ${selectedAppt?.id === appt.id
                                    ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                                    : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                                    }`}
                            >
                                <div>
                                    <p className="font-bold text-gray-800">{appt.patient_name}</p>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">{appt.age}Y · {appt.gender}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] font-black text-blue-600 bg-white px-2 py-1 rounded-md shadow-sm border border-blue-100">
                                        #{appt.id}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Vitals Form */}
            <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b flex items-center gap-3 bg-gray-50/50">
                    <Clipboard className="text-blue-600" size={24} />
                    <h2 className="text-lg font-bold text-gray-800 tracking-tight">Clinical Vitals Entry</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-8">
                    {selectedAppt ? (
                        <form onSubmit={handleSaveVitals} className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                            <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] text-blue-600 font-black mb-1 uppercase tracking-[.2em] opacity-80">Recording For:</p>
                                    <p className="text-2xl font-black text-gray-800 tracking-tight">{selectedAppt.patient_name}</p>
                                </div>
                                <Activity className="text-blue-200" size={40} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Blood Pressure (mmHg)</label>
                                    <input
                                        required
                                        placeholder="e.g. 120/80"
                                        value={vitals.bp}
                                        onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-bold text-gray-700"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Pulse (bpm)</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="e.g. 72"
                                        value={vitals.pulse}
                                        onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-bold text-gray-700"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Temperature (°F)</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.1"
                                        placeholder="e.g. 98.6"
                                        value={vitals.temperature}
                                        onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-bold text-gray-700"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Weight (kg)</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.1"
                                        placeholder="e.g. 70.0"
                                        value={vitals.weight}
                                        onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-bold text-gray-700"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Nursing Observations</label>
                                    <textarea
                                        value={vitals.nurse_notes}
                                        onChange={(e) => setVitals({ ...vitals, nurse_notes: e.target.value })}
                                        placeholder="Enter patient condition, complaints, or general appearance..."
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-gray-700 h-32 resize-none"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 uppercase tracking-[.2em] text-sm"
                            >
                                <Save size={20} />
                                {loading ? 'Saving Data...' : 'Finalize & Send to Doctor'}
                            </button>
                        </form>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                            <div className="p-8 bg-gray-50 rounded-full">
                                <Clipboard size={64} className="opacity-10" />
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-400 uppercase tracking-widest">Operator Module</p>
                                <p className="text-sm mt-1 max-w-sm font-medium">Select a patient from the waiting list to begin vital sign collection and clinical assessment.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NurseHome;
