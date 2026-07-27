import React, { useEffect, useState, Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import RightPanel from './components/layout/RightPanel.jsx';
import Footer from './components/layout/Footer.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';

// Route Level Code Splitting
const Home = lazy(() => import('./pages/Home.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Explore = lazy(() => import('./pages/Explore.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

// API Configuration
import { API_BASE_URL } from './config/api.js';

// Suspense Fallback Loader
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500/20 border-t-indigo-500" />
  </div>
);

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
    <ErrorBoundary>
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
            <Suspense fallback={<PageLoader />}>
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
            </Suspense>
          </main>

          {/* Right Trending / Suggestions Panel (Hidden on small and medium screens) */}
          <div className="hidden lg:block lg:col-span-1">
            <RightPanel />
          </div>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;
