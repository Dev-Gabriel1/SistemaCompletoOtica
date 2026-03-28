import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { base44 } from './api/base44Client';
import Auth from './pages/Auth';
import Layout from './Layout';
import Dashboard from './pages/Dashboard';
import Sales from './pages/Sales';
import Clients from './pages/Clients';
import Prescriptions from './pages/Prescriptions';
import Production from './pages/Production';
import Frames from './pages/Frames';
import Lenses from './pages/Lenses';
import Financial from './pages/Financial';
import Reports from './pages/Reports';
import Products from './pages/Products';

// Wrapper to pass active page name to Layout
function LayoutWrapper({ children, pageName }) {
    return <Layout currentPageName={pageName}>{children}</Layout>;
}

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        base44.auth.me()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="h-screen flex items-center justify-center bg-slate-900 text-white font-semibold">Verificando Credenciais Seguras...</div>;
    
    if (!user) {
        return <Auth onLogin={setUser} />;
    }

    return (
        <Router>
            <Routes>
                <Route path="/" element={<LayoutWrapper pageName="Dashboard"><Dashboard /></LayoutWrapper>} />
                <Route path="/dashboard" element={<LayoutWrapper pageName="Dashboard"><Dashboard /></LayoutWrapper>} />
                <Route path="/sales" element={<LayoutWrapper pageName="Sales"><Sales /></LayoutWrapper>} />
                <Route path="/clients" element={<LayoutWrapper pageName="Clients"><Clients /></LayoutWrapper>} />
                <Route path="/prescriptions" element={<LayoutWrapper pageName="Prescriptions"><Prescriptions /></LayoutWrapper>} />
                <Route path="/production" element={<LayoutWrapper pageName="Production"><Production /></LayoutWrapper>} />
                <Route path="/products" element={<LayoutWrapper pageName="Products"><Products /></LayoutWrapper>} />
                <Route path="/frames" element={<LayoutWrapper pageName="Frames"><Frames /></LayoutWrapper>} />
                <Route path="/lenses" element={<LayoutWrapper pageName="Lenses"><Lenses /></LayoutWrapper>} />
                <Route path="/financial" element={<LayoutWrapper pageName="Financial"><Financial /></LayoutWrapper>} />
                <Route path="/reports" element={<LayoutWrapper pageName="Reports"><Reports /></LayoutWrapper>} />
            </Routes>
        </Router>
    );
}
