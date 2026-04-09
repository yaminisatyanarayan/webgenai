import { motion } from 'framer-motion';
import { LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

function AuthButton({ isDarkMode }) {
  const { user, loading, isAuthenticated, login, logout } = useAuth();

  if (loading) {
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`p-2 rounded-lg ${
          isDarkMode 
            ? 'bg-white/5 border border-white/10 text-white' 
            : 'bg-white border border-gray-200 text-gray-700'
        }`}
      >
        <User size={18} />
      </motion.div>
    );
  }

  if (isAuthenticated && user) {
    // User is signed in - show user info and sign out button
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <img 
            src={user.picture} 
            alt={user.name}
            className="w-8 h-8 rounded-full border border-white/20"
          />
          <span className={`text-sm font-medium hidden sm:block ${
            isDarkMode ? 'text-white' : 'text-gray-700'
          }`}>
            {user.name?.split(' ')[0]}
          </span>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={logout}
          className={`p-2 rounded-lg transition-colors ${
            isDarkMode 
              ? 'bg-white/5 border border-white/10 text-white hover:bg-white/10' 
              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
          }`}
          title="Sign Out"
        >
          <LogOut size={18} />
        </motion.button>
      </div>
    );
  }

  // User is not signed in - show sign in button
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={login}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
        isDarkMode
          ? 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
          : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 shadow-sm'
      }`}
    >
      <LogIn size={18} />
      <span className="text-sm">Sign In with Google</span>
    </motion.button>
  );
}

export default AuthButton;