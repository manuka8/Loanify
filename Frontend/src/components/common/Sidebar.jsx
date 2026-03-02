import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  History,
  Bell,
  Settings,
  LogOut,
  Users,
  Settings2,
  PlusSquare,
  BarChart3,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const customerLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Discovery', icon: Search, path: '/dashboard/discover' },
    { name: 'My Loans', icon: FileText, path: '/dashboard/loans' },
    { name: 'Payments', icon: CreditCard, path: '/dashboard/payments' },
    { name: 'History', icon: History, path: '/dashboard/history' },
    { name: 'Notifications', icon: Bell, path: '/dashboard/notifications' },
  ];

  const adminLinks = [
    { name: 'Admin Hub', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Loan Requests', icon: FileText, path: '/dashboard/admin/loans' },
    { name: 'Loan Types', icon: Settings2, path: '/dashboard/admin/types' },
    { name: 'Manage Users', icon: Users, path: '/dashboard/admin/users' },
    { name: 'Analytics', icon: BarChart3, path: '/dashboard/admin/analytics' },
  ];

  const links = user?.role === 'customer' ? customerLinks : adminLinks;

  return (
    <aside className="w-64 bg-white h-screen sticky top-0 border-r border-gray-100 flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <div className="bg-primary-600 p-2 rounded-lg">
            <CreditCard className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">Loanify</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${isActive
                ? 'bg-primary-50 text-primary-600 font-semibold shadow-sm'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
              <Icon className="h-5 w-5" />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <Link
          to="/dashboard/settings"
          className="flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-gray-50 transition-all"
        >
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </Link>
        <button
          onClick={logout}
          className="flex items-center space-x-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all w-full text-left"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>

      <div className="p-6 bg-slate-50 border-t border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{user?.full_name || 'User'}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role || 'Guest'}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
