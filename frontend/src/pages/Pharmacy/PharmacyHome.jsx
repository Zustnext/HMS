import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { Pill, Receipt, Save, CreditCard, Search, Package, User, Clock, Trash2, Plus, RefreshCw, CheckCircle } from 'lucide-react';

const PharmacyHome = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [activeBill, setActiveBill] = useState(null);
    const [bill, setBill] = useState({ consultation_fee: 500, medicine_fee: 0, ipd_fee: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchPrescriptions();
        const interval = setInterval(fetchPrescriptions, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchPrescriptions = async () => {
        try {
            const res = await api.get('http://localhost:5000/api/pharmacy/pending');
            setPrescriptions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const groupedPrescriptions = Object.values(prescriptions.reduce((acc, curr) => {
        if (!acc[curr.appointment_id]) {
            acc[curr.appointment_id] = {
                id: curr.appointment_id,
                patient_name: curr.patient_name,
                age: curr.age,
                medicines: []
            };
        }
        acc[curr.appointment_id].medicines.push(curr);
        return acc;
    }, {}));

    const calculateFees = (apptId) => {
        const patientMeds = prescriptions.filter(p => p.appointment_id === apptId);
        const medicine_fee = patientMeds.length * 150; // Mock calculation
        setBill({ ...bill, medicine_fee });
        setSelectedAppt(apptId);
        setActiveBill(null);
    };

    const handleGenerateBill = async () => {
        setLoading(true);
        try {
            const res = await api.post('http://localhost:5000/api/pharmacy/generate-bill', {
                appointment_id: selectedAppt,
                ...bill
            });
            setActiveBill(res.data);
        } catch (err) {
            alert('Error generating bill');
        }
        setLoading(false);
    };

    const handlePayment = async () => {
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/pharmacy/pay', { bill_id: activeBill.id });
            setSelectedAppt(null);
            setActiveBill(null);
            fetchPrescriptions();
            alert('Payment Successful and Patient Discharged.');
        } catch (err) {
            alert('Error processing payment');
        }
        setLoading(false);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)] overflow-hidden">
            {/* Pending Bills */}
            <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        <Pill className="text-blue-600" size={24} />
                        <h2 className="text-lg font-bold text-gray-800">Dispensing Queue</h2>
                    </div>
                    <button onClick={fetchPrescriptions} className="text-blue-600 hover:bg-white p-2 rounded-lg transition-all">
                        <RefreshCw size={18} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                    {groupedPrescriptions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400 opacity-20">
                            <Package size={48} className="mb-4" />
                            <p className="text-sm font-bold uppercase tracking-widest">Queue Empty</p>
                        </div>
                    ) : (
                        groupedPrescriptions.map(group => (
                            <div
                                key={group.id}
                                onClick={() => calculateFees(group.id)}
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAppt === group.id
                                    ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                                    : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                                    }`}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-bold text-gray-800">{group.patient_name}</p>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">{group.age}Y · ID #{group.id}</p>
                                    </div>
                                    <span className="text-[10px] font-black text-blue-600 bg-white px-2 py-1 rounded shadow-sm border border-blue-50">
                                        {group.medicines.length} ITEMS
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Billing Terminal */}
            <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b flex items-center gap-3 bg-gray-50/50">
                    <Receipt className="text-blue-600" size={24} />
                    <h2 className="text-lg font-bold text-gray-800 tracking-tight">Billing & Settlement</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-8">
                    {selectedAppt ? (
                        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                            {!activeBill ? (
                                <div className="space-y-8">
                                    <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100">
                                        <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-4">Prescribed Medication</h3>
                                        <div className="space-y-2">
                                            {prescriptions.filter(p => p.appointment_id === selectedAppt).map((p, i) => (
                                                <div key={i} className="flex justify-between items-center py-2 border-b border-blue-100/50 last:border-0">
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-800">{p.medicine_name}</p>
                                                        <p className="text-[10px] text-gray-500 font-medium uppercase">{p.dosage} · {p.frequency} · {p.duration}</p>
                                                    </div>
                                                    <span className="text-xs font-bold text-gray-400">₹150.00</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Consultation Fee</label>
                                            <input type="number" readOnly value={bill.consultation_fee} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-700 outline-none" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pharmacy Charges</label>
                                            <input type="number" value={bill.medicine_fee} onChange={(e) => setBill({ ...bill, medicine_fee: e.target.value })} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Misc/IPD Charges</label>
                                            <input type="number" value={bill.ipd_fee} onChange={(e) => setBill({ ...bill, ipd_fee: e.target.value })} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleGenerateBill}
                                        disabled={loading}
                                        className="w-full py-4 bg-gray-800 text-white rounded-xl font-bold shadow-lg hover:bg-gray-900 transition-all flex items-center justify-center gap-3 uppercase tracking-[.2em] text-sm"
                                    >
                                        <Receipt size={20} />
                                        Generate Invoice
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-8 animate-in zoom-in-95">
                                    <div className="bg-gray-50 p-10 rounded-2xl border-2 border-dashed border-gray-200 text-center">
                                        <CheckCircle className="text-green-500 mx-auto mb-4" size={48} />
                                        <h3 className="text-2xl font-black text-gray-800 tracking-tight">Invoice Generated</h3>
                                        <p className="text-gray-500 font-medium uppercase text-[10px] tracking-widest mt-1">Pending Final Settlement</p>

                                        <div className="my-8 py-8 border-y border-gray-200 flex justify-between items-center px-10">
                                            <span className="text-gray-500 font-bold uppercase tracking-widest text-sm">Total Receivable</span>
                                            <span className="text-4xl font-black text-gray-800 tracking-tighter">₹{activeBill.total_amount}</span>
                                        </div>

                                        <button
                                            onClick={handlePayment}
                                            disabled={loading}
                                            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 uppercase tracking-[.2em] text-sm"
                                        >
                                            <CreditCard size={20} />
                                            Confirm Payment & Discharge
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                            <div className="p-8 bg-gray-50 rounded-full">
                                <Receipt size={64} className="opacity-10" />
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-400 uppercase tracking-widest">Financial Terminal</p>
                                <p className="text-sm mt-1 max-w-sm font-medium">Select a patient session from the queue to process clinical billing and medications.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PharmacyHome;
