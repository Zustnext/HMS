import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import DashboardHome from './pages/Dashboard/DashboardHome';
import ReceptionHome from './pages/Reception/ReceptionHome';
import NurseHome from './pages/Nurse/NurseHome';
import DoctorHome from './pages/Doctor/DoctorHome';
import LabHome from './pages/Lab/LabHome';
import PharmacyHome from './pages/Pharmacy/PharmacyHome';
import IPDHome from './pages/IPD/IPDHome';

const PrivateRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
    return children;
};

function App() {
    return (
        <AuthProvider>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                    <Route path="/" element={<Layout />}>
                        <Route index element={<DashboardHome />} />
                        <Route path="reception" element={<PrivateRoute roles={['Receptionist', 'Admin']}><ReceptionHome /></PrivateRoute>} />
                        <Route path="nurse" element={<PrivateRoute roles={['Nurse', 'Admin']}><NurseHome /></PrivateRoute>} />
                        <Route path="doctor" element={<PrivateRoute roles={['Doctor', 'Admin']}><DoctorHome /></PrivateRoute>} />
                        <Route path="lab" element={<PrivateRoute roles={['LabTechnician', 'Admin']}><LabHome /></PrivateRoute>} />
                        <Route path="pharmacy" element={<PrivateRoute roles={['Pharmacist', 'Admin']}><PharmacyHome /></PrivateRoute>} />
                        <Route path="ipd" element={<PrivateRoute roles={['Nurse', 'Doctor', 'Admin']}><IPDHome /></PrivateRoute>} />
                    </Route>
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
