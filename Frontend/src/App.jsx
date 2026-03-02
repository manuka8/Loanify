import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Dashboard Pages
import UserOverview from './pages/dashboard/UserOverview';
import AdminOverview from './pages/dashboard/AdminOverview';
import ApplyLoan from './pages/dashboard/ApplyLoan';
import MyLoans from './pages/dashboard/MyLoans';
import Notifications from './pages/dashboard/Notifications';
import ManageLoans from './pages/dashboard/ManageLoans';
import LoanTypes from './pages/dashboard/LoanTypes';
import UserManagement from './pages/dashboard/UserManagement';
import LoanApplicationWizard from './pages/dashboard/LoanApplicationWizard';
import AnalyticsDashboard from './pages/dashboard/AnalyticsDashboard';
import LoanDiscovery from './pages/dashboard/LoanDiscovery';

const DashboardEntry = () => {
  const { user } = useAuth();
  if (user?.role === 'admin' || user?.role === 'super_admin') {
    return <AdminOverview />;
  }
  return <UserOverview />;
};

const Placeholder = ({ title }) => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
    <div className="bg-white p-20 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-slate-400">
      <p className="text-lg">Module "{title}" is under construction</p>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardEntry />} />
            <Route path="apply" element={<LoanApplicationWizard />} />
            <Route path="discover" element={<LoanDiscovery />} />
            <Route path="loans" element={<MyLoans />} />
            <Route path="notifications" element={<Notifications />} />

            <Route path="payments" element={<Placeholder title="Make Payment" />} />
            <Route path="history" element={<Placeholder title="Transaction History" />} />
            <Route path="settings" element={<Placeholder title="Account Settings" />} />

            {/* Admin Specific */}
            <Route path="admin/loans" element={<ManageLoans />} />
            <Route path="admin/types" element={<LoanTypes />} />
            <Route path="admin/users" element={<UserManagement />} />
            <Route path="admin/analytics" element={<AnalyticsDashboard />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
