import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { Users, Stethoscope, FlaskConical, Pill, Bed, Activity, Calendar, TrendingUp } from 'lucide-react';

const DashboardHome = () => {
    const [stats, setStats] = useState({
        totalPatients: 0,
        todayAppointments: 0,
        pendingLab: 0,
        activeIPD: 0,
        pendingPharmacy: 0
    });

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [patientsRes, labRes, ipdRes, pharmRes] = await Promise.all([
                api.get('http://localhost:5000/api/patients'),
                api.get('http://localhost:5000/api/lab/pending'),
                api.get('http://localhost:5000/api/ipd/active-admissions'),
                api.get('http://localhost:5000/api/pharmacy/pending')
            ]);

            const patients = patientsRes.data;
            setStats({
                totalPatients: patients.length,
                todayAppointments: patients.filter(p => new Date(p.appointment_date).toDateString() === new Date().toDateString()).length,
                pendingLab: labRes.data.length,
                activeIPD: ipdRes.data.length,
                pendingPharmacy: pharmRes.data.length
            });
        } catch (err) {
            console.error(err);
        }
    };

    const statCards = [
        { title: 'Total Patients', value: stats.totalPatients, icon: <Users size={24} className="text-blue-600" />, bg: 'bg-blue-50', border: 'border-blue-100' },
        { title: 'Today\'s Visits', value: stats.todayAppointments, icon: <Calendar size={24} className="text-indigo-600" />, bg: 'bg-indigo-50', border: 'border-indigo-100' },
        { title: 'Pending Lab Tests', value: stats.pendingLab, icon: <FlaskConical size={24} className="text-purple-600" />, bg: 'bg-purple-50', border: 'border-purple-100' },
        { title: 'Active IPD Admissions', value: stats.activeIPD, icon: <Bed size={24} className="text-orange-600" />, bg: 'bg-orange-50', border: 'border-orange-100' },
        { title: 'Pharmacy Queue', value: stats.pendingPharmacy, icon: <Pill size={24} className="text-rose-600" />, bg: 'bg-rose-50', border: 'border-rose-100' }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Hospital Activity Tracker</h2>
                    <p className="text-gray-500 text-sm">Real-time overview of medical departments and patient flow.</p>
                </div>
                <div className="mt-4 md:mt-0 flex gap-3">
                    <span className="flex items-center gap-2 bg-green-50 text-green-700 font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-widest border border-green-100 cursor-default">
                        <Activity size={16} /> Live Feed Active
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {statCards.map((card, idx) => (
                    <div key={idx} className={`p-6 rounded-xl border flex flex-col items-center justify-center text-center transition-all hover:scale-105 hover:shadow-md cursor-pointer ${card.bg} ${card.border}`}>
                        <div className="p-3 bg-white rounded-full mb-4 shadow-sm">
                            {card.icon}
                        </div>
                        <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{card.title}</h4>
                        <p className="text-3xl font-black text-gray-800">{card.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm min-h-[300px] flex flex-col justify-center items-center text-center">
                    <TrendingUp size={48} className="text-gray-200 mb-4" />
                    <h3 className="text-lg font-bold text-gray-800">Workflow Efficiency Analytics</h3>
                    <p className="text-sm font-medium text-gray-500 max-w-sm mt-2">Comprehensive data visualization will appear here as more patient metrics are aggregated.</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm min-h-[300px] flex flex-col justify-center items-center text-center">
                    <Stethoscope size={48} className="text-gray-200 mb-4" />
                    <h3 className="text-lg font-bold text-gray-800">Department Performance</h3>
                    <p className="text-sm font-medium text-gray-500 max-w-sm mt-2">Compare patient clearance rates across Reception, Nursing, and Outpatient Departments.</p>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
