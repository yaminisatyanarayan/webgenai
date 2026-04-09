import { useState, useEffect } from 'react';
import { signInWithRedirect, getRedirectResult, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { motion } from 'framer-motion';
import { LogIn, LogOut, User, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import ErrorDisplay from './ErrorDisplay';

function GoogleSignIn({ user, onAuthStateChange, isDarkMode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [permanentError, setPermanentError] = useState(null);

  // Handle redirect result on component mount
  useEffect(() => {
    const handleRedirectResult = async () => {
      if (!isFirebaseConfigured) return;
      
      try {
        console.log('Checking for redirect result...');
        const result = await getRedirectResult(auth);
        
        if (result?.user) {
          console.log('Redirect result found, user:', result.user.email);
          onAuthStateChange(result.user);
          toast.success('Successfully signed in!', {
            className: 'custom-toast'
          });
        } else {
          console.log('No redirect result found');
        }
      } catch (error) {
        // More specific error handling with clear user messages
        let errorMessage = '';
        
        if (error.code === 'auth/invalid-api-key') {
          errorMessage = 'FIREBASE SETUP ERROR: Invalid API key in configuration';
        } else if (error.code === 'auth/network-request-failed') {
          errorMessage = 'NETWORK ERROR: Check your internet connection';
        } else if (error.code === 'auth/operation-not-allowed') {
          errorMessage = 'FIREBASE SETUP ERROR: Google sign-in not enabled! Enable it in Firebase Console → Authentication → Sign-in method';
        } else if (error.code === 'auth/unauthorized-domain') {
          errorMessage = 'DOMAIN ERROR: localhost not authorized in Firebase Console';
        } else {
          errorMessage = `Authentication error: ${error.code || error.message}`;
        }
        
        // Show persistent error display
        setPermanentError(errorMessage);
        
        // Show both toast and alert for maximum visibility
        toast.error(errorMessage, {
          className: 'custom-toast',
          duration: 8000
        });
        
        alert(`AUTHENTICATION ERROR AFTER REDIRECT:\n\n${errorMessage}\n\nPlease check FIREBASE_AUTH_TROUBLESHOOTING.md for step-by-step fix instructions.`);
      }
    };

    handleRedirectResult();
  }, [onAuthStateChange]);

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      toast.error('Firebase not configured. Please see FIREBASE_SETUP.md', {
        className: 'custom-toast',
        duration: 5000
      });
      return;
    }

    // Show user-visible status instead of just console logs
    toast.loading('Redirecting to Google sign-in...', {
      id: 'signing-in',
      className: 'custom-toast'
    });
    
    setIsLoading(true);
    
    try {
      // Use redirect method directly to avoid CORS issues
      await signInWithRedirect(auth, googleProvider);
      // Note: The redirect will handle the rest, component will unmount
    } catch (error) {
      toast.dismiss('signing-in');
      setIsLoading(false);
      
      // Show the specific error directly to user
      let errorMessage = '';
      
      if (error.code === 'auth/api-key-not-valid' || error.code === 'auth/invalid-api-key') {
        errorMessage = 'Firebase API key invalid. Please check FIREBASE_SETUP.md';
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'ERROR: Google sign-in not enabled in Firebase Console! Go to Firebase Console → Authentication → Sign-in method → Enable Google';
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMessage = 'ERROR: Domain not authorized! Add localhost:5173 to Firebase authorized domains';
      } else if (error.message && error.message.includes('404')) {
        errorMessage = 'ERROR: 404 - Google provider not found! Enable Google authentication in Firebase Console';
      } else {
        errorMessage = `Sign-in error: ${error.code || error.message || 'Unknown error'}`;
      }
      
      // Show persistent error display
      setPermanentError(errorMessage);
      
      // Show error as toast (visible) and also alert (more visible)
      toast.error(errorMessage, {
        className: 'custom-toast',
        duration: 8000
      });
      
      // Also show as alert for maximum visibility
      setTimeout(() => {
        alert(`SIGN-IN ERROR:\n\n${errorMessage}\n\nCheck FIREBASE_AUTH_TROUBLESHOOTING.md for detailed steps.`);
      }, 500);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onAuthStateChange(null);
      toast.success('Signed out successfully!', {
        className: 'custom-toast'
      });
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out.', {
        className: 'custom-toast'
      });
    }
  };

  if (user) {
    // User is signed in - show user info and sign out button
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <img 
            src={user.photoURL} 
            alt={user.displayName}
            className="w-8 h-8 rounded-full border border-white/20"
          />
          <span className={`text-sm font-medium hidden sm:block ${
            isDarkMode ? 'text-white' : 'text-gray-700'
          }`}>
            {user.displayName?.split(' ')[0]}
          </span>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSignOut}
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
    <>
      <ErrorDisplay 
        error={permanentError} 
        onClose={() => setPermanentError(null)}
        isDarkMode={isDarkMode}
      />
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={signInWithGoogle}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 ${
        !isFirebaseConfigured
          ? 'bg-orange-500/10 border border-orange-500/20 text-orange-500'
          : isDarkMode
            ? 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 shadow-sm'
      }`}
      title={!isFirebaseConfigured ? 'Firebase not configured - check FIREBASE_SETUP.md' : ''}
    >
      {isLoading ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <User size={18} />
        </motion.div>
      ) : !isFirebaseConfigured ? (
        <AlertCircle size={18} />
      ) : (
        <LogIn size={18} />
      )}
      <span className="text-sm">
        {isLoading 
          ? 'Redirecting...' 
          : !isFirebaseConfigured 
            ? 'Setup Required'
            : 'Sign In with Google'
        }
      </span>
    </motion.button>
    </>
  );
}

export default GoogleSignIn;