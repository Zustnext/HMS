import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { Bed, Users, History, Landmark, Save, UserCheck, CheckCircle2, Activity, ClipboardList, Send, LogOut, Clock, Search } from 'lucide-react';

const IPDHome = () => {
    const [wards, setWards] = useState([]);
    const [pendingAdmissions, setPendingAdmissions] = useState([]);
    const [activeAdmissions, setActiveAdmissions] = useState([]);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [selectedActive, setSelectedActive] = useState(null);
    const [observationsList, setObservationsList] = useState([]);
    const [admissionForm, setAdmissionForm] = useState({ ward_id: '', bed_number: '' });
    const [observation, setObservation] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (selectedActive) {
            fetchObservations(selectedActive.id);
        }
    }, [selectedActive]);

    const fetchData = async () => {
        try {
            const [wRes, pRes, aRes] = await Promise.all([
                api.get('http://localhost:5000/api/ipd/wards'),
                api.get('http://localhost:5000/api/ipd/pending-admissions'),
                api.get('http://localhost:5000/api/ipd/active-admissions')
            ]);
            setWards(wRes.data);
            setPendingAdmissions(pRes.data);
            setActiveAdmissions(aRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchObservations = async (ipdId) => {
        try {
            const res = await api.get(`http://localhost:5000/api/ipd/observations?ipd_id=${ipdId}`);
            setObservationsList(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAdmit = async () => {
        if (!admissionForm.ward_id || !admissionForm.bed_number) {
            alert('Please select ward and bed number');
            return;
        }
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/ipd/admit', {
                appointment_id: selectedAppt.id,
                ward_id: admissionForm.ward_id,
                bed_number: admissionForm.bed_number
            });
            alert('Patient Admitted to Ward!');
            setSelectedAppt(null);
            setAdmissionForm({ ward_id: '', bed_number: '' });
            fetchData();
        } catch (err) {
            alert('Error admitting patient');
        }
        setLoading(false);
    };

    const handleAddObservation = async () => {
        if (!observation) return;
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/ipd/observation', {
                ipd_id: selectedActive.id,
                observation
            });
            setObservation('');
            fetchObservations(selectedActive.id);
        } catch (err) {
            alert('Error adding observation');
        }
        setLoading(false);
    };

    const handleFlagDoctor = async () => {
        const notes = prompt('Enter priority notes for doctor:');
        if (!notes) return;
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/ipd/flag-doctor', {
                ipd_id: selectedActive.id,
                notes
            });
            alert('Flag raised on Doctor dashboard.');
        } catch (err) {
            alert('Error flagging doctor');
        }
        setLoading(false);
    };

    const handleDischarge = async () => {
        if (!window.confirm('Confirm Discharge Initiation? Patient will move to Pharmacy billing.')) return;
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/ipd/request-discharge', {
                ipd_id: selectedActive.id
            });
            alert('Patient moved for final settlement.');
            setSelectedActive(null);
            fetchData();
        } catch (err) {
            alert('Error requesting discharge');
        }
        setLoading(false);
    };

    return (
        <div className="space-y-6">
            {/* Ward Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {wards.map(ward => (
                    <div key={ward.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black text-gray-400 border border-transparent uppercase tracking-widest mb-1">{ward.name}</p>
                            <div className="flex items-end gap-2">
                                <span className="text-3xl font-black text-gray-800">{ward.available_beds}</span>
                                <span className="text-gray-400 font-bold mb-1 text-sm">/ {ward.total_beds} Free</span>
                            </div>
                        </div>
                        <div className={`p-3 rounded-xl ${ward.available_beds > 0 ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-300'}`}>
                            <Bed size={28} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start h-[calc(100vh-280px)] overflow-hidden">
                {/* Queue Control */}
                <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
                    <div className="p-6 border-b bg-gray-50/50">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Users className="text-blue-600" size={20} />
                            Inflow Control
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
                        <div className="space-y-3">
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest ml-1">New Bed Requests</p>
                            <div className="space-y-2">
                                {pendingAdmissions.map(appt => (
                                    <div
                                        key={appt.id}
                                        onClick={() => { setSelectedAppt(appt); setSelectedActive(null); }}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAppt?.id === appt.id ? 'border-blue-600 bg-blue-50/50' : 'border-transparent bg-gray-50 hover:bg-gray-100'}`}
                                    >
                                        <p className="font-bold text-gray-800 text-sm">{appt.patient_name}</p>
                                        <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase">{appt.age}Y · {appt.gender}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3 border-t pt-6">
                            <p className="text-[10px] font-black text-green-600 uppercase tracking-widest ml-1">Current Admissions</p>
                            <div className="space-y-2">
                                {activeAdmissions.map(adm => (
                                    <div
                                        key={adm.id}
                                        onClick={() => { setSelectedActive(adm); setSelectedAppt(null); }}
                                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedActive?.id === adm.id ? 'border-green-600 bg-green-50/50' : 'border-transparent bg-gray-50 hover:bg-gray-100'}`}
                                    >
                                        <p className="font-bold text-gray-800 text-sm">{adm.patient_name}</p>
                                        <p className="text-[10px] text-green-600 font-bold mt-1 uppercase tracking-tighter">{adm.ward_name} · BED: {adm.bed_number}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desk Area */}
                <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-gray-100 h-full overflow-hidden flex flex-col">
                    {selectedAppt ? (
                        <div className="p-8 space-y-8 animate-in slide-in-from-right-4">
                            <div>
                                <h2 className="text-2xl font-black text-gray-800 tracking-tight">Allocate Patient Bed</h2>
                                <p className="text-gray-500 text-sm mt-1">Assigning <span className="text-blue-600 font-bold">{selectedAppt.patient_name}</span> to active ward.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Select Target Ward</label>
                                    <select
                                        value={admissionForm.ward_id}
                                        onChange={(e) => setAdmissionForm({ ...admissionForm, ward_id: e.target.value })}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-700"
                                    >
                                        <option value="">Choose Ward...</option>
                                        {wards.filter(w => w.available_beds > 0).map(ward => (
                                            <option key={ward.id} value={ward.id}>{ward.name} ({ward.available_beds} beds free)</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Bed Label/Number</label>
                                    <input
                                        placeholder="e.g. ICU-009"
                                        value={admissionForm.bed_number}
                                        onChange={(e) => setAdmissionForm({ ...admissionForm, bed_number: e.target.value })}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-700"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleAdmit}
                                disabled={loading}
                                className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 uppercase tracking-[.2em] text-sm"
                            >
                                <CheckCircle2 size={20} />
                                {loading ? 'Assigning...' : 'Finalize Bed Admission'}
                            </button>
                        </div>
                    ) : selectedActive ? (
                        <div className="flex flex-col h-full animate-in slide-in-from-right-4">
                            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white">
                                        <Activity size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-800">{selectedActive.patient_name}</h2>
                                        <p className="text-[10px] text-green-600 font-bold uppercase tracking-widest mt-0.5">{selectedActive.ward_name} · BED: {selectedActive.bed_number}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={handleFlagDoctor} className="p-2.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors border border-orange-100">
                                        <Send size={18} />
                                    </button>
                                    <button onClick={handleDischarge} className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-colors border border-red-100">
                                        Discharge
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-x divide-gray-100 overflow-hidden">
                                <div className="flex flex-col overflow-hidden">
                                    <div className="p-4 bg-gray-50/80 border-b flex items-center gap-2">
                                        <History size={16} className="text-blue-600" />
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Clinical Log History</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                                        {observationsList.map((obs, idx) => (
                                            <div key={idx} className="relative pl-6 border-l-2 border-blue-100 last:border-0 pb-6">
                                                <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-blue-500" />
                                                <p className="text-[9px] font-bold text-blue-600 uppercase tracking-tighter mb-1">
                                                    {new Date(obs.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(obs.timestamp).toLocaleDateString()}
                                                </p>
                                                <p className="text-sm font-medium text-gray-700 leading-relaxed">{obs.observation}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="p-6 flex flex-col gap-4 bg-gray-50/20">
                                    <div className="flex items-center gap-2">
                                        <ClipboardList size={16} className="text-blue-600" />
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">New Observation</span>
                                    </div>
                                    <textarea
                                        value={observation}
                                        onChange={(e) => setObservation(e.target.value)}
                                        placeholder="Record vitals, response to treatment..."
                                        className="flex-1 w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium resize-none shadow-inner"
                                    />
                                    <button
                                        onClick={handleAddObservation}
                                        disabled={loading || !observation}
                                        className="w-full py-3 bg-gray-800 text-white rounded-lg font-bold shadow-md hover:bg-gray-900 transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-[10px]"
                                    >
                                        <Save size={16} />
                                        {loading ? 'Recording...' : 'Update Records'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-300 space-y-6">
                            <div className="p-8 bg-gray-50 rounded-full">
                                <Landmark size={64} className="opacity-10" />
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-400 uppercase tracking-widest">In-Patient Control</p>
                                <p className="text-sm mt-1 max-w-sm font-medium">Select a patient profile to manage bed assignment or clinical observations.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IPDHome;
