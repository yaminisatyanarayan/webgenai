import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.jsx';

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  return (
    <nav className="bg-gradient-to-r from-[#0f0f1a] to-[#1a1a2e] border-b border-white/10 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left: Logo */}
        <div 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <motion.div 
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="w-10 h-10 bg-gradient-to-br from-[#6c63ff] to-[#00d4aa] rounded-lg flex items-center justify-center"
          >
            <span className="text-white font-bold text-xl">W</span>
          </motion.div>
          <span className="text-xl font-bold text-white group-hover:text-[#6c63ff] transition-colors">
            WebGenAI
          </span>
        </div>

        {/* Right: User Info */}
        <div className="flex items-center gap-4">
          {/* User Avatar & Name */}
          <div 
            className="flex items-center gap-3 cursor-pointer relative"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-[#6c63ff] to-[#00d4aa] rounded-full flex items-center justify-center">
              {user?.picture ? (
                <img 
                  src={user.picture} 
                  alt={user.name} 
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-white font-semibold text-lg">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <span className="text-white font-medium">
              {user?.name || 'User'}
            </span>
            <svg 
              className={`w-4 h-4 text-white/60 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>

            {/* Dropdown Menu */}
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full right-0 mt-2 w-48 bg-[#1a1a2e] border border-white/10 rounded-lg shadow-lg overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-sm text-white/60">Signed in as</p>
                  <p className="text-sm font-medium text-white truncate">{user?.email}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/dashboard');
                    setShowDropdown(false);
                  }}
                  className="w-full px-4 py-2 text-left text-white hover:bg-white/10 transition-colors"
                >
                  Dashboard
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLogout();
                  }}
                  className="w-full px-4 py-2 text-left text-red-400 hover:bg-white/10 transition-colors"
                >
                  Logout
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;