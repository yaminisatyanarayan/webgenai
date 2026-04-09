import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Clock, Upload, Globe, Copy, X, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const deploymentSteps = [
  { id: 'preparing', label: 'Preparing files', icon: Clock },
  { id: 'uploading', label: 'Uploading to Vercel', icon: Upload },
  { id: 'building', label: 'Building project', icon: Loader },
  { id: 'deploying', label: 'Deploying to production', icon: Globe },
  { id: 'completed', label: 'Deployment successful', icon: CheckCircle }
];

function DeploymentModal({ isOpen, onClose, isDarkMode, htmlContent, projectName }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [deploymentUrl, setDeploymentUrl] = useState('');
  const [error, setError] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);

  useEffect(() => {
    if (isOpen && htmlContent) {
      startDeployment();
    }
  }, [isOpen]);

  const startDeployment = async () => {
    setIsDeploying(true);
    setError('');
    setCurrentStep(0);

    try {
      // Step 1: Preparing files
      await simulateStep(0, 1000);

      // Step 2: Uploading
      await simulateStep(1, 1500);

      // Step 3: Building
      await simulateStep(2, 2000);

      // Step 4: Deploying
      await simulateStep(3, 1500);

      // Call deployment API
      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          html_content: htmlContent,
          project_name: projectName || 'webgenai-project'
        })
      });

      if (!response.ok) {
        throw new Error('Deployment failed');
      }

      const data = await response.json();
      
      if (data.success && data.url) {
        // Step 5: Completed
        setCurrentStep(4);
        setDeploymentUrl(data.url);
        
        toast.success('Deployment successful!');
      } else {
        throw new Error(data.error || 'Deployment failed');
      }
    } catch (err) {
      console.error('Deployment error:', err);
      setError(err.message || 'Deployment failed. Please try again.');
      toast.error(err.message || 'Deployment failed');
    } finally {
      setIsDeploying(false);
    }
  };

  const simulateStep = (stepIndex, duration) => {
    return new Promise((resolve) => {
      setCurrentStep(stepIndex);
      setTimeout(resolve, duration);
    });
  };

  const copyUrl = async () => {
    if (!deploymentUrl) return;
    
    try {
      await navigator.clipboard.writeText(deploymentUrl);
      toast.success('URL copied to clipboard!');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = deploymentUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('URL copied to clipboard!');
    }
  };

  const handleClose = () => {
    if (!isDeploying) {
      onClose();
      setCurrentStep(0);
      setDeploymentUrl('');
      setError('');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-2xl p-6 shadow-2xl ${
              isDarkMode ? 'bg-gray-900 border border-white/10' : 'bg-white'
            }`}
          >
            {/* Close button */}
            {!isDeploying && (
              <button
                onClick={handleClose}
                className={`absolute top-4 right-4 p-1 rounded-lg transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-white/10 text-white/60 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
                }`}
              >
                <X size={20} />
              </button>
            )}

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#6c63ff] to-[#00d4aa] rounded-2xl flex items-center justify-center">
                <Globe size={32} className="text-white" />
              </div>
              <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Deploy to Vercel
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-white/60' : 'text-gray-500'}`}>
                Publishing your website to the world
              </p>
            </div>

            {/* Progress Steps */}
            <div className="space-y-3 mb-6">
              {deploymentSteps.map((step, index) => {
                const Icon = step.icon;
                const isActive = index === currentStep;
                const isCompleted = index < currentStep || (index === 4 && deploymentUrl);
                
                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                      isActive 
                        ? isDarkMode 
                          ? 'bg-[#6c63ff]/20 border border-[#6c63ff]/30' 
                          : 'bg-blue-50 border border-blue-200'
                        : isCompleted
                        ? isDarkMode
                          ? 'bg-green-500/10 border border-green-500/20'
                          : 'bg-green-50 border border-green-200'
                        : isDarkMode
                        ? 'bg-white/5 border border-white/10'
                        : 'bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div className={`flex-shrink-0 ${
                      isActive && step.id !== 'completed'
                        ? 'animate-spin' 
                        : ''
                    }`}>
                      <Icon 
                        size={20} 
                        className={
                          isCompleted 
                            ? 'text-green-500'
                            : isActive
                            ? 'text-[#6c63ff]'
                            : isDarkMode
                            ? 'text-white/40'
                            : 'text-gray-400'
                        }
                      />
                    </div>
                    <span className={`text-sm font-medium ${
                      isCompleted || isActive
                        ? isDarkMode ? 'text-white' : 'text-gray-900'
                        : isDarkMode ? 'text-white/60' : 'text-gray-500'
                    }`}>
                      {step.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
              >
                <p className="text-sm text-red-400">{error}</p>
              </motion.div>
            )}

            {/* Success URL */}
            {deploymentUrl && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-lg mb-4 ${
                  isDarkMode 
                    ? 'bg-green-500/10 border border-green-500/20' 
                    : 'bg-green-50 border border-green-200'
                }`}
              >
                <p className={`text-xs font-medium mb-2 ${
                  isDarkMode ? 'text-green-400' : 'text-green-700'
                }`}>
                  Your website is live at:
                </p>
                <p className={`text-xs mb-2 ${
                  isDarkMode ? 'text-white/60' : 'text-gray-600'
                }`}>
                  Note: It may take 10-30 seconds for the site to be fully deployed.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={deploymentUrl}
                    readOnly
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-mono ${
                      isDarkMode 
                        ? 'bg-black/20 text-white border border-white/10' 
                        : 'bg-white text-gray-900 border border-gray-200'
                    }`}
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={copyUrl}
                    className={`p-2 rounded-lg transition-colors ${
                      isDarkMode 
                        ? 'bg-white/10 hover:bg-white/20 text-white' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <Copy size={16} />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              {deploymentUrl ? (
                <>
                  <motion.a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-3 bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] text-white rounded-lg font-medium text-center transition-all"
                  >
                    Visit Site
                  </motion.a>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleClose}
                    className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                      isDarkMode 
                        ? 'bg-white/10 hover:bg-white/20 text-white' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    Done
                  </motion.button>
                </>
              ) : (
                <button
                  disabled={isDeploying}
                  className={`w-full py-3 rounded-lg font-medium ${
                    isDeploying
                      ? 'bg-gray-500/20 text-gray-400 cursor-not-allowed'
                      : isDarkMode
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {isDeploying ? 'Deploying...' : 'Cancel'}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default DeploymentModal;