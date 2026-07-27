import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import RightPanel from './components/layout/RightPanel.jsx';
import Footer from './components/layout/Footer.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';

// Pages
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import Explore from './pages/Explore.jsx';
import Notifications from './pages/Notifications.jsx';
import NotFound from './pages/NotFound.jsx';

// API Configuration
import { API_BASE_URL } from './config/api.js';

function App() {
  const [apiStatus, setApiStatus] = useState({ status: 'checking', data: null });

  // Phase 1 Health Check Verification
  useEffect(() => {
    fetch(`${API_BASE_URL}/health`)
      .then((res) => res.json())
      .then((data) => setApiStatus({ status: 'online', data }))
      .catch((err) => setApiStatus({ status: 'offline', data: err.message }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Navigation Bar */}
      <Navbar apiStatus={apiStatus} />

      {/* Main Responsive Grid Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-6 pt-20 px-4 pb-12">
        {/* Left Navigation Sidebar (Hidden on small screens) */}
        <div className="hidden md:block md:col-span-1">
          <Sidebar />
        </div>

        {/* Central Feed and Page Content */}
        <main className="col-span-1 md:col-span-2 lg:col-span-3 min-h-[80vh]">
          <Routes>
            <Route path="/" element={<Home apiStatus={apiStatus} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/profile/:username"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/explore"
              element={
                <ProtectedRoute>
                  <Explore />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {/* Right Trending / Suggestions Panel (Hidden on small and medium screens) */}
        <div className="hidden lg:block lg:col-span-1">
          <RightPanel />
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
