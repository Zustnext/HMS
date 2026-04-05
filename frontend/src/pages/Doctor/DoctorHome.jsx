import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { Stethoscope, Clipboard, Save, Search, CheckCircle2, User, Activity, FileText, Pill, FlaskConical, Calendar, Clock, Trash2, Plus } from 'lucide-react';

const DoctorHome = () => {
    const [appointments, setAppointments] = useState([]);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [consultation, setConsultation] = useState({ symptoms: '', diagnosis: '', treatment_plan: '' });
    const [prescriptions, setPrescriptions] = useState([]);
    const [labTests, setLabTests] = useState([]);
    const [ipdRecommendation, setIpdRecommendation] = useState(false);
    const [labResults, setLabResults] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAppointments();
        const interval = setInterval(fetchAppointments, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (selectedAppt) {
            fetchLabResults(selectedAppt.id);
        }
    }, [selectedAppt]);

    const fetchLabResults = async (apptId) => {
        try {
            const res = await api.get(`http://localhost:5000/api/doctor/lab-results?appointment_id=${apptId}`);
            setLabResults(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAppointments = async () => {
        try {
            const res = await api.get('http://localhost:5000/api/patients');
            setAppointments(res.data.filter(a => ['VitalsTaken', 'LabCompleted', 'IPD', 'Consulted'].includes(a.status)));
        } catch (err) {
            console.error(err);
        }
    };

    const addMedication = () => {
        setPrescriptions([...prescriptions, { medicine_name: '', dosage: '', frequency: '', duration: '', quantity: 1 }]);
    };

    const removeMedication = (index) => {
        setPrescriptions(prescriptions.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/doctor/consultation', {
                appointment_id: selectedAppt.id,
                ...consultation,
                prescriptions,
                lab_tests: labTests,
                ipd_recommendation: ipdRecommendation
            });

            setSelectedAppt(null);
            setConsultation({ symptoms: '', diagnosis: '', treatment_plan: '' });
            setPrescriptions([]);
            setLabTests([]);
            setIpdRecommendation(false);
            fetchAppointments();
            alert('Consultation completed successfully.');
        } catch (err) {
            alert('Error saving consultation');
        }
        setLoading(false);
    };

    const filteredAppts = appointments.filter(a => a.patient_name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)] overflow-hidden">
            {/* Queue Sidebar */}
            <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-5 border-b bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Activity className="text-blue-600" size={20} />
                            Wait List
                        </div>
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{filteredAppts.length}</span>
                    </h3>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                        <input
                            type="text"
                            placeholder="Find Patient..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-xs font-bold focus:ring-4 focus:ring-blue-100 transition-all outline-none text-slate-700"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">
                    {filteredAppts.length === 0 ? (
                        <div className="text-center py-20 text-gray-400 opacity-40 italic text-sm">No patients in queue</div>
                    ) : (
                        filteredAppts.map((appt) => (
                            <div
                                key={appt.id}
                                onClick={() => setSelectedAppt(appt)}
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAppt?.id === appt.id
                                    ? 'border-blue-600 bg-blue-50/50'
                                    : 'border-transparent bg-gray-50 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <p className="font-bold text-gray-800 truncate">{appt.patient_name}</p>
                                    {appt.status === 'IPD' && <span className="bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">IPD</span>}
                                </div>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase">{appt.age}Y · {appt.gender}</span>
                                    <span className="text-[8px] font-black uppercase text-blue-600 bg-white px-2 py-0.5 rounded shadow-sm border border-blue-50">
                                        {appt.status === 'LabCompleted' ? 'REPORT READY' : 'READY'}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Consultation Main */}
            <div className="lg:col-span-9 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                {selectedAppt ? (
                    <form onSubmit={handleSubmit} className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">{selectedAppt.patient_name.charAt(0)}</div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800 tracking-tight">{selectedAppt.patient_name}</h2>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{selectedAppt.age} Years · Patient #{selectedAppt.id}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
                            {/* Lab Results Badge */}
                            {labResults.length > 0 && (
                                <div className="bg-green-50/80 p-5 rounded-xl border border-green-100">
                                    <h4 className="text-[10px] font-black text-green-700 uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <FlaskConical size={14} /> Available Lab Findings
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {labResults.map(report => (
                                            <div key={report.id} className="bg-white p-3 rounded-lg border border-green-100 shadow-sm">
                                                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1.5">{report.test_name}</p>
                                                <p className="text-sm font-bold text-gray-700">{report.result}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-gray-800 mb-2">
                                        <FileText size={18} className="text-blue-600" />
                                        <h3 className="font-bold text-sm uppercase tracking-widest">Clinical Assessment</h3>
                                    </div>
                                    <div className="space-y-4">
                                        <textarea
                                            placeholder="Symptoms & History..."
                                            value={consultation.symptoms}
                                            onChange={(e) => setConsultation({ ...consultation, symptoms: e.target.value })}
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all h-32 resize-none text-sm font-medium"
                                        />
                                        <textarea
                                            placeholder="Clinical Diagnosis..."
                                            value={consultation.diagnosis}
                                            onChange={(e) => setConsultation({ ...consultation, diagnosis: e.target.value })}
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all h-32 resize-none text-sm font-medium"
                                        />
                                        <textarea
                                            placeholder="Treatment Plan..."
                                            value={consultation.treatment_plan}
                                            onChange={(e) => setConsultation({ ...consultation, treatment_plan: e.target.value })}
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all h-32 resize-none text-sm font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-gray-800 mb-4">
                                            <div className="flex items-center gap-2">
                                                <Pill size={18} className="text-rose-600" />
                                                <h3 className="font-bold text-sm uppercase tracking-widest">Prescription</h3>
                                            </div>
                                            <button type="button" onClick={addMedication} className="text-blue-600 hover:text-blue-700 font-bold text-xs flex items-center gap-1 uppercase tracking-widest">
                                                <Plus size={14} /> Add Medicine
                                            </button>
                                        </div>
                                        <div className="space-y-3">
                                            {prescriptions.map((p, idx) => (
                                                <div key={idx} className="p-4 bg-gray-50 border border-gray-200 rounded-xl relative group">
                                                    <button onClick={() => removeMedication(idx)} className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                                        <Trash2 size={14} />
                                                    </button>
                                                    <input
                                                        placeholder="Medicine Name..."
                                                        value={p.medicine_name}
                                                        onChange={(e) => {
                                                            const newP = [...prescriptions];
                                                            newP[idx].medicine_name = e.target.value;
                                                            setPrescriptions(newP);
                                                        }}
                                                        className="w-full bg-transparent border-none outline-none font-bold text-gray-800 text-sm mb-2"
                                                    />
                                                    <div className="grid grid-cols-3 gap-2">
                                                        <input
                                                            placeholder="Dosage"
                                                            value={p.dosage}
                                                            onChange={(e) => {
                                                                const newP = [...prescriptions];
                                                                newP[idx].dosage = e.target.value;
                                                                setPrescriptions(newP);
                                                            }}
                                                            className="bg-white px-2 py-1.5 rounded-lg border border-gray-100 text-[10px] font-bold text-gray-600"
                                                        />
                                                        <input
                                                            placeholder="Frequency"
                                                            value={p.frequency}
                                                            onChange={(e) => {
                                                                const newP = [...prescriptions];
                                                                newP[idx].frequency = e.target.value;
                                                                setPrescriptions(newP);
                                                            }}
                                                            className="bg-white px-2 py-1.5 rounded-lg border border-gray-100 text-[10px] font-bold text-gray-600"
                                                        />
                                                        <input
                                                            placeholder="Duration"
                                                            value={p.duration}
                                                            onChange={(e) => {
                                                                const newP = [...prescriptions];
                                                                newP[idx].duration = e.target.value;
                                                                setPrescriptions(newP);
                                                            }}
                                                            className="bg-white px-2 py-1.5 rounded-lg border border-gray-100 text-[10px] font-bold text-gray-600"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                            {prescriptions.length === 0 && <p className="text-[10px] text-gray-400 italic text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200 uppercase tracking-widest font-bold">No medications added</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2 text-gray-800 mb-4">
                                            <FlaskConical size={18} className="text-purple-600" />
                                            <h3 className="font-bold text-sm uppercase tracking-widest">Lab Orders</h3>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['Complete Blood Count', 'Blood Sugar', 'Lipid Profile', 'Liver Function Test', 'Kidney Function Test', 'Thyroid Profile'].map(test => (
                                                <label key={test} className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors border border-gray-100">
                                                    <input
                                                        type="checkbox"
                                                        checked={labTests.includes(test)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) setLabTests([...labTests, test]);
                                                            else setLabTests(labTests.filter(t => t !== test));
                                                        }}
                                                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                    />
                                                    <span className="text-xs font-bold text-gray-700">{test}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t bg-gray-50/50 flex flex-col gap-4">
                            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                <input
                                    type="checkbox"
                                    id="ipd-rec"
                                    checked={ipdRecommendation}
                                    onChange={(e) => setIpdRecommendation(e.target.checked)}
                                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="ipd-rec" className="text-sm font-bold text-blue-800 cursor-pointer">Recommend for IPD Admission (Stationary Care)</label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button
                                    type="submit"
                                    disabled={loading || labTests.length === 0}
                                    className="py-4 bg-purple-600 text-white rounded-xl font-bold shadow-lg shadow-purple-100 hover:bg-purple-700 transition-all flex items-center justify-center gap-3 uppercase tracking-[.1em] text-[10px] disabled:opacity-50"
                                >
                                    <FlaskConical size={18} />
                                    Send to Lab
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !ipdRecommendation}
                                    className="py-4 bg-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-100 hover:bg-orange-700 transition-all flex items-center justify-center gap-3 uppercase tracking-[.1em] text-[10px] disabled:opacity-50"
                                >
                                    <CheckCircle2 size={18} />
                                    Send to IPD
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || (!consultation.diagnosis && labTests.length === 0 && !ipdRecommendation)}
                                    className="py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 uppercase tracking-[.1em] text-[10px] disabled:opacity-50"
                                >
                                    <Save size={18} />
                                    Complete & Pharmacy
                                </button>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                        <div className="p-8 bg-gray-50 rounded-full">
                            <Stethoscope size={64} className="opacity-10" />
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-gray-400 uppercase tracking-widest">Medical Workstation</p>
                            <p className="text-sm mt-1 max-w-sm font-medium">Please select a patient session from the queue to start clinical evaluation and treatment planning.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorHome;
