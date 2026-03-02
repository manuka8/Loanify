import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Landmark, LogIn, UserPlus, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const isAuthPage = location.pathname.includes('/login') || location.pathname.includes('/register');
  const isDashboard = location.pathname.includes('/dashboard');

  if (isDashboard) return null;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Landmark className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-gray-900">Loanify</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Home</Link>
            <Link to="/about" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">About</Link>
            <Link to="/contact" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Contact</Link>
            
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/dashboard" className="bg-primary-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-sm">Dashboard</Link>
                <button onClick={logout} className="text-gray-600 hover:text-red-600 font-medium">Logout</button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 font-medium">
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="bg-primary-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-sm flex items-center space-x-1">
                  <UserPlus className="h-4 w-4" />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 hover:text-gray-900">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 py-4 space-y-4">
          <Link to="/" className="block text-gray-600 font-medium">Home</Link>
          <Link to="/about" className="block text-gray-600 font-medium">About</Link>
          <Link to="/contact" className="block text-gray-600 font-medium">Contact</Link>
          <hr />
          {user ? (
            <Link to="/dashboard" className="block text-primary-600 font-bold">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="block text-gray-600 font-medium">Login</Link>
              <Link to="/register" className="block text-primary-600 font-bold">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
