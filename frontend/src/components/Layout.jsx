import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Home,
    Users,
    Stethoscope,
    FlaskConical,
    Pill,
    Bed,
    LogOut,
    Hospital
} from 'lucide-react';

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Logout is disabled in bypass mode
    // const handleLogout = () => {
    //     logout();
    //     navigate('/login');
    // };

    const menuItems = [
        { name: 'Dashboard', icon: <Home size={20} />, path: '/', roles: ['Admin', 'Receptionist', 'Nurse', 'Doctor', 'LabTechnician', 'Pharmacist'] },
        { name: 'Reception', icon: <Users size={20} />, path: '/reception', roles: ['Admin', 'Receptionist'] },
        { name: 'Nurse Desk', icon: <Stethoscope size={20} />, path: '/nurse', roles: ['Admin', 'Nurse'] },
        { name: 'Doctor Desk', icon: <Hospital size={20} />, path: '/doctor', roles: ['Admin', 'Doctor'] },
        { name: 'Laboratory', icon: <FlaskConical size={20} />, path: '/lab', roles: ['Admin', 'LabTechnician'] },
        { name: 'Pharmacy', icon: <Pill size={20} />, path: '/pharmacy', roles: ['Admin', 'Pharmacist'] },
        { name: 'IPD/Wards', icon: <Bed size={20} />, path: '/ipd', roles: ['Admin', 'Nurse', 'Doctor'] },
    ];

    const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role));

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg flex flex-col">
                <div className="p-6 flex items-center gap-3 border-b">
                    <Hospital className="text-blue-600" size={32} />
                    <span className="font-bold text-xl text-gray-800">LifeCare HMS</span>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {filteredMenu.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${location.pathname === item.path
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {item.icon}
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-4">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-gray-800 truncate">{user?.full_name}</p>
                            <p className="text-xs text-gray-500">{user?.role}</p>
                        </div>
                    </div>
                    {/* Logout button removed for standalone mode
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                    */}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm relative z-10">
                    <h1 className="text-xl font-bold text-gray-800">
                        {filteredMenu.find(item => item.path === location.pathname)?.name || 'Dashboard'}
                    </h1>
                    <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                </header>

                <main className="flex-1 p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
