import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { deployAPI } from '../lib/api';

function DeployModal({ isOpen, onClose, htmlContent, projectName }) {
  const [deployStatus, setDeployStatus] = useState('idle'); // idle, deploying, success, error
  const [deployedUrl, setDeployedUrl] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const deploymentSteps = [
    { icon: '📦', text: 'Preparing files...' },
    { icon: '☁️', text: 'Uploading to Vercel...' },
    { icon: '🔗', text: 'Generating your URL...' }
  ];

  useEffect(() => {
    if (isOpen && deployStatus === 'idle' && htmlContent) {
      startDeployment();
    }
  }, [isOpen]);

  const startDeployment = async () => {
    setDeployStatus('deploying');
    setCurrentStep(0);
    setErrorMessage('');
    
    try {
      // Simulate progress through steps
      for (let i = 0; i < deploymentSteps.length; i++) {
        setCurrentStep(i);
        if (i < deploymentSteps.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }
      
      // Make actual deployment request
      const response = await deployAPI.deploy({
        html_content: htmlContent,
        project_name: projectName || 'my-website'
      });
      
      if (response.success && response.url) {
        setDeployedUrl(response.url);
        setDeployStatus('success');
        toast.success('Website deployed successfully!');
      } else {
        throw new Error(response.error || 'Deployment failed');
      }
    } catch (error) {
      console.error('Deployment error:', error);
      setDeployStatus('error');
      setErrorMessage(error.message || 'Failed to deploy website. Please try again.');
      toast.error('Deployment failed');
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(deployedUrl);
      toast.success('URL copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy URL');
    }
  };

  const handleRetry = () => {
    setDeployStatus('idle');
    startDeployment();
  };

  const handleClose = () => {
    onClose();
    // Reset state after modal closes
    setTimeout(() => {
      setDeployStatus('idle');
      setDeployedUrl('');
      setCurrentStep(0);
      setErrorMessage('');
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={deployStatus !== 'deploying' ? handleClose : undefined}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Deploy to Vercel</h2>
              {deployStatus !== 'deploying' && (
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            
            {/* Content */}
            <div className="p-6">
              {deployStatus === 'deploying' && (
                <div className="space-y-4">
                  {deploymentSteps.map((step, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ 
                        opacity: currentStep >= index ? 1 : 0.3,
                        x: 0
                      }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <span className={`text-2xl ${currentStep === index ? 'animate-bounce' : ''}`}>
                        {step.icon}
                      </span>
                      <span className={`text-white ${currentStep === index ? 'font-semibold' : ''}`}>
                        {step.text}
                      </span>
                      {currentStep > index && (
                        <svg className="w-5 h-5 text-green-500 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </motion.div>
                  ))}
                  <div className="mt-6 flex justify-center">
                    <div className="w-8 h-8 border-2 border-[#6c63ff] border-t-transparent rounded-full animate-spin" />
                  </div>
                </div>
              )}
              
              {deployStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-4"
                >
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Successfully Deployed!</h3>
                    <p className="text-white/60 text-sm mb-4">Your website is now live at:</p>
                    <div className="bg-white/10 rounded-lg p-3 flex items-center gap-2">
                      <a
                        href={deployedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#00d4aa] hover:text-[#00c4a0] underline flex-1 truncate"
                      >
                        {deployedUrl}
                      </a>
                      <button
                        onClick={handleCopyUrl}
                        className="text-white/60 hover:text-white transition-colors"
                        title="Copy URL"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-3 justify-center pt-4">
                    <a
                      href={deployedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] text-white font-semibold px-6 py-2 rounded-lg transition-all duration-300"
                    >
                      View Site
                    </a>
                    <button
                      onClick={handleClose}
                      className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-2 rounded-lg transition-all duration-300"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              )}
              
              {deployStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-4"
                >
                  <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Deployment Failed</h3>
                    <p className="text-white/60 text-sm">{errorMessage}</p>
                  </div>
                  <div className="flex gap-3 justify-center pt-4">
                    <button
                      onClick={handleRetry}
                      className="bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] text-white font-semibold px-6 py-2 rounded-lg transition-all duration-300"
                    >
                      Try Again
                    </button>
                    <button
                      onClick={handleClose}
                      className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-2 rounded-lg transition-all duration-300"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default DeployModal;