import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // Default mock user bypassing login
    const [user, setUser] = useState({
        id: 1,
        role: 'Admin',
        username: 'admin',
        full_name: 'System Administrator'
    });
    
    // Auth is instantaneous since we bypassed it
    const loading = false;

    const login = async (username, password) => {
        // Mock login response if ever called
        return { success: true };
    };

    const logout = () => {
        console.log("Logout triggered, but auth bypass is active. No action taken.");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
