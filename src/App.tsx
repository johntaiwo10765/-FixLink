import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { UserRole } from './types';
import { initializeMockData } from './utils/mockData';
import { SubscriptionService } from './services/subscriptionService';

// Import client pages
import { ClientDashboard } from './pages/client/Dashboard';
import { PostJob } from './pages/client/PostJob';
import { Wallet as ClientWallet } from './pages/client/Wallet';
import { Escrow } from './pages/client/Escrow';

// Import handyman pages
import { HandymanDashboard } from './pages/handyman/Dashboard';
import { MyJobs } from './pages/handyman/MyJobs';
import { Wallet as HandymanWallet } from './pages/handyman/Wallet';
import { Subscription } from './pages/handyman/Subscription';

// Import shared pages
import { Notifications } from './pages/Notifications';

// Placeholder components for routes
const Settings = () => <div className="text-2xl font-bold">Settings - Coming Soon</div>;
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <p className="text-xl text-gray-600">Page not found</p>
    </div>
  </div>
);

function App() {
  useEffect(() => {
    // Initialize mock data on app load
    initializeMockData();
    
    // Check subscription renewals on app load
    SubscriptionService.checkRenewals();
    
    // Set up periodic renewal checks (every 24 hours)
    const renewalCheckInterval = setInterval(() => {
      SubscriptionService.checkRenewals();
    }, 24 * 60 * 60 * 1000); // 24 hours
    
    return () => clearInterval(renewalCheckInterval);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Client Routes */}
        <Route
          path="/client/*"
          element={
            <ProtectedRoute allowedRole={UserRole.CLIENT}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="post-job" element={<PostJob />} />
          <Route path="wallet" element={<ClientWallet />} />
          <Route path="escrow" element={<Escrow />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Handyman Routes */}
        <Route
          path="/handyman/*"
          element={
            <ProtectedRoute allowedRole={UserRole.HANDYMAN}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<HandymanDashboard />} />
          <Route path="my-jobs" element={<MyJobs />} />
          <Route path="wallet" element={<HandymanWallet />} />
          <Route path="subscription" element={<Subscription />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
