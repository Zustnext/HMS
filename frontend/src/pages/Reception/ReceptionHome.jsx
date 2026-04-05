import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Calendar, Search, CheckCircle, RefreshCcw, User } from 'lucide-react';
const ReceptionHome = () => {
    const [appointments, setAppointments] = useState([]);
    const [showRegModal, setShowRegModal] = useState(false);
    const [newPatient, setNewPatient] = useState({ name: '', age: '', gender: 'Male', contact: '', address: '' });
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        fetchAppointments();
        const interval = setInterval(fetchAppointments, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await api.get('http://localhost:5000/api/patients');
            setAppointments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('http://localhost:5000/api/patients/register', newPatient);
            await api.post('http://localhost:5000/api/patients/book', { patient_id: res.data.id });
            setShowRegModal(false);
            setNewPatient({ name: '', age: '', gender: 'Male', contact: '', address: '' });
            fetchAppointments();
            alert('Patient Registered & Appointment Booked Successfully! Transferring to Nurse Desk...');
            navigate('/nurse');
        } catch (err) {
            alert('Error registering patient');
        }
        setLoading(false);
    };

    const filteredAppts = appointments.filter(a => a.patient_name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Reception Dashboard</h2>
                    <p className="text-gray-500 text-sm">Welcome! Manage patient registrations and hospital appointments.</p>
                </div>
                <div className="flex gap-4 w-full md:w-auto items-center">
                    <div className="relative md:w-72">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                        <input
                            type="text"
                            placeholder="Search Patients (ID, Name)..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border-none rounded-xl outline-none focus:ring-4 focus:ring-blue-100 transition-all font-bold text-xs text-slate-700"
                        />
                    </div>
                    <button
                        onClick={() => setShowRegModal(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-md hover:bg-blue-700 transition-all whitespace-nowrap text-xs uppercase tracking-widest"
                    >
                        <UserPlus size={16} />
                        Register Patient
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <Calendar className="text-blue-600" size={20} />
                        Today's Appointments
                    </h3>
                    <button onClick={fetchAppointments} className="text-blue-600 hover:text-blue-700 p-2 hover:bg-white rounded-lg transition-all">
                        <RefreshCcw size={18} />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/80">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Patient Name</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Age / Gender</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Time</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredAppts.map((appt) => (
                                <tr key={appt.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                                                {appt.patient_name.charAt(0)}
                                            </div>
                                            <span className="font-bold text-gray-800">{appt.patient_name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">{appt.age}Y · {appt.gender}</td>
                                    <td className="px-6 py-4 text-gray-500 text-sm font-medium">{new Date(appt.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${appt.status === 'Scheduled' ? 'bg-yellow-100 text-yellow-700' :
                                            appt.status === 'Discharged' ? 'bg-green-100 text-green-700' :
                                                appt.status === 'Consulted' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-purple-100 text-purple-700'
                                            }`}>
                                            {appt.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {appt.status === 'Scheduled' ? (
                                            <span className="text-xs text-blue-600 font-bold italic bg-blue-50 px-3 py-1 rounded-full">In Queue</span>
                                        ) : (
                                            <CheckCircle className="text-green-500" size={18} />
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredAppts.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400 italic font-medium">No appointments found matching your search.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Registration Modal */}
            {showRegModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="bg-blue-600 p-6 text-white">
                            <h3 className="text-xl font-bold">New Patient Enrollment</h3>
                            <p className="text-blue-100 text-xs mt-1 uppercase tracking-widest font-medium opacity-80">Patient Details & Scheduling</p>
                        </div>
                        <form onSubmit={handleRegister} className="p-8 space-y-5">
                            <div className="grid grid-cols-2 gap-5">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                                    <input
                                        required
                                        value={newPatient.name}
                                        onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Age</label>
                                    <input
                                        type="number"
                                        required
                                        value={newPatient.age}
                                        onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm"
                                        placeholder="25"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Gender</label>
                                    <select
                                        value={newPatient.gender}
                                        onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm"
                                    >
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Contact Number</label>
                                    <input
                                        required
                                        value={newPatient.contact}
                                        onChange={(e) => setNewPatient({ ...newPatient, contact: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm"
                                        placeholder="+1234567890"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Residential Address</label>
                                    <textarea
                                        value={newPatient.address}
                                        onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm h-24 resize-none"
                                        placeholder="Detailed address..."
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowRegModal(false)}
                                    className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-all text-sm uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all text-sm uppercase tracking-widest"
                                >
                                    {loading ? 'Processing...' : 'Confirm Registration'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReceptionHome;
