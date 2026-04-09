import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';

function ErrorDisplay({ error, onClose, isDarkMode }) {
  if (!error) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        className="fixed top-4 left-4 right-4 z-[9999] max-w-2xl mx-auto"
      >
        <div className={`p-4 rounded-xl border-l-4 shadow-2xl ${
          isDarkMode 
            ? 'bg-red-900/90 border-red-500 text-white backdrop-blur-sm' 
            : 'bg-red-50 border-red-500 text-red-900'
        }`}>
          <div className="flex items-start gap-3">
            <AlertCircle size={24} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">Authentication Error</h3>
              <p className="text-sm leading-relaxed mb-3">{error}</p>
              <div className={`text-xs p-2 rounded ${
                isDarkMode ? 'bg-white/10' : 'bg-red-100'
              }`}>
                💡 <strong>Quick Fix:</strong> Go to Firebase Console → Authentication → Sign-in method → Enable Google provider
              </div>
            </div>
            <button
              onClick={onClose}
              className={`p-1 rounded hover:bg-red-500/20 transition-colors ${
                isDarkMode ? 'text-white' : 'text-red-700'
              }`}
            >
              <X size={20} />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default ErrorDisplay;