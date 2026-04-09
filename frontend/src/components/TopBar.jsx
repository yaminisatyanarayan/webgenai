import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Sparkles, Download, ChevronDown, Copy, FileText, Archive, ArrowLeft, Rocket } from 'lucide-react';
import toast from 'react-hot-toast';
import GoogleSignIn from './GoogleSignIn';
import DeploymentModal from './DeploymentModal';

function TopBar({ 
  isDarkMode, 
  toggleDarkMode, 
  currentVersion, 
  currentCode, 
  user, 
  onAuthStateChange, 
  currentProject, 
  onBackToDashboard 
}) {
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [showDeploymentModal, setShowDeploymentModal] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowExportDropdown(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setShowExportDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const extractCSSandJS = (htmlCode) => {
    if (!htmlCode) return { html: '', css: '', js: '' };
    
    // Extract CSS from <style> tags
    const cssRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    let css = '';
    let match;
    while ((match = cssRegex.exec(htmlCode)) !== null) {
      css += match[1] + '\n';
    }
    
    // Extract JS from <script> tags
    const jsRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
    let js = '';
    while ((match = jsRegex.exec(htmlCode)) !== null) {
      js += match[1] + '\n';
    }
    
    // Remove style and script tags from HTML
    let html = htmlCode
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    
    // Add external CSS and JS links
    if (css.trim()) {
      html = html.replace('<head>', '<head>\n    <link rel="stylesheet" href="style.css">');
    }
    if (js.trim()) {
      html = html.replace('</body>', '    <script src="script.js"></script>\n</body>');
    }
    
    return { html: html.trim(), css: css.trim(), js: js.trim() };
  };

  const handleDownloadHTML = () => {
    if (!currentCode) return;
    
    const blob = new Blob([currentCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webgenai-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowExportDropdown(false);
    
    toast.success('HTML file downloaded successfully!', {
      className: 'custom-toast'
    });
  };

  const handleDownloadZip = async () => {
    if (!currentCode) return;
    
    const { html, css, js } = extractCSSandJS(currentCode);
    
    // Create a simple ZIP structure (using JSZip would be ideal, but we'll create a simple solution)
    const files = [
      { name: 'index.html', content: html || currentCode },
      ...(css ? [{ name: 'style.css', content: css }] : []),
      ...(js ? [{ name: 'script.js', content: js }] : [])
    ];
    
    // For now, we'll download the files separately since we don't have JSZip
    // In a real implementation, you'd use JSZip library
    files.forEach((file, index) => {
      setTimeout(() => {
        const blob = new Blob([file.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, index * 100);
    });
    
    setShowExportDropdown(false);
    
    toast.success(`Downloaded ${files.length} files successfully!`, {
      className: 'custom-toast'
    });
  };

  const handleCopyCode = async () => {
    if (!currentCode) return;
    
    try {
      await navigator.clipboard.writeText(currentCode);
      toast.success('Code copied to clipboard!', {
        className: 'custom-toast'
      });
    } catch (err) {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = currentCode;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Code copied to clipboard!', {
        className: 'custom-toast'
      });
    }
    
    setShowExportDropdown(false);
  };

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`h-16 border-b px-6 flex items-center justify-between transition-colors relative z-50 ${
        isDarkMode 
          ? 'bg-white/5 border-white/10 backdrop-blur-sm' 
          : 'bg-gray-50 border-gray-200'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Back to Dashboard button */}
        {user && currentProject && onBackToDashboard && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBackToDashboard}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode 
                ? 'bg-white/5 border border-white/10 text-white hover:bg-white/10' 
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
            title="Back to Dashboard"
          >
            <ArrowLeft size={18} />
          </motion.button>
        )}

        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="text-[#6c63ff]"
        >
          <Sparkles size={28} />
        </motion.div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] bg-clip-text text-transparent">
            WebGenAI
          </h1>
          {currentProject && (
            <p className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-500'}`}>
              {currentProject.name}
            </p>
          )}
        </div>
        {currentVersion && (
          <span className="px-3 py-1 bg-[#6c63ff]/20 text-[#6c63ff] text-sm rounded-full border border-[#6c63ff]/30">
            v{currentVersion}
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-3">
        {/* Deploy Button */}
        {currentCode && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowDeploymentModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] text-white rounded-lg font-medium transition-all"
          >
            <Rocket size={18} />
            <span className="text-sm">Deploy</span>
          </motion.button>
        )}
        
        {/* Export Dropdown */}
        {currentCode && (
          <div className="relative" ref={dropdownRef}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowExportDropdown(!showExportDropdown)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'bg-white/5 border border-white/10 text-white hover:bg-white/10' 
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Download size={18} />
              <span className="text-sm font-medium">Export</span>
              <ChevronDown size={16} className={`transition-transform ${showExportDropdown ? 'rotate-180' : ''}`} />
            </motion.button>

            <AnimatePresence>
              {showExportDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`fixed right-4 top-20 w-64 rounded-xl shadow-2xl border z-[9999] backdrop-blur-lg overflow-hidden ${
                    isDarkMode 
                      ? 'bg-gray-900/96 border-white/10 shadow-black/50' 
                      : 'bg-white/96 border-gray-200 shadow-gray-500/25'
                  }`}
                  style={{
                    position: 'fixed',
                    right: '1rem',
                    top: '4rem'
                  }}
                >
                  <div className="p-2">
                    <motion.button
                      whileHover={{ backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleDownloadHTML}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200 ${
                        isDarkMode ? 'text-white hover:text-white' : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      <FileText size={16} />
                      <span>Download as .html</span>
                    </motion.button>
                    
                    <div className={`my-1 h-px ${isDarkMode ? 'bg-white/10' : 'bg-gray-200'}`} />
                    
                    <motion.button
                      whileHover={{ backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleDownloadZip}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200 ${
                        isDarkMode ? 'text-white hover:text-white' : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      <Archive size={16} />
                      <span>Download as .zip</span>
                    </motion.button>
                    
                    <div className={`my-1 h-px ${isDarkMode ? 'bg-white/10' : 'bg-gray-200'}`} />
                    
                    <motion.button
                      whileHover={{ backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCopyCode}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200 ${
                        isDarkMode ? 'text-white hover:text-white' : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      <Copy size={16} />
                      <span>Copy code</span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <GoogleSignIn 
          user={user} 
          onAuthStateChange={onAuthStateChange} 
          isDarkMode={isDarkMode} 
        />

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleDarkMode}
          className={`p-2 rounded-lg transition-colors ${
            isDarkMode 
              ? 'bg-white/5 border border-white/10 text-white hover:bg-white/10' 
              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
          }`}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </motion.button>
      </div>
      
      {/* Deployment Modal */}
      <DeploymentModal
        isOpen={showDeploymentModal}
        onClose={() => setShowDeploymentModal(false)}
        isDarkMode={isDarkMode}
        htmlContent={currentCode}
        projectName={currentProject?.name || 'webgenai-project'}
      />
    </motion.header>
  );
}

export default TopBar;