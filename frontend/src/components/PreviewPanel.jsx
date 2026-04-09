import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Tablet, Smartphone, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

function PreviewPanel({ code, deviceView, setDeviceView }) {
  const iframeRef = useRef(null);
  const previousCode = useRef('');
  
  useEffect(() => {
    if (code && code !== previousCode.current) {
      previousCode.current = code;
      toast.success('Preview Updated ✓', {
        duration: 2000,
        position: 'top-right',
        className: 'custom-toast'
      });
    }
  }, [code]);
  
  const getDeviceStyles = (device) => {
    switch (device) {
      case 'desktop':
        return {
          container: 'w-full h-full',
          frame: 'w-full h-full bg-white rounded-lg shadow-2xl overflow-hidden'
        };
      case 'tablet':
        return {
          container: 'w-full h-full flex justify-center',
          frame: 'w-[768px] h-full bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-gray-300 max-w-full'
        };
      case 'mobile':
        return {
          container: 'w-full h-full flex justify-center',
          frame: 'w-[375px] h-full bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-gray-800 max-w-full'
        };
      default:
        return {
          container: 'w-full h-full',
          frame: 'w-full h-full bg-white rounded-lg shadow-2xl overflow-hidden'
        };
    }
  };
  
  const refreshPreview = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDeviceView('desktop')}
            className={`p-2 rounded-lg transition-colors ${
              deviceView === 'desktop'
                ? 'bg-[#6c63ff] text-white'
                : 'glass hover:bg-white/10'
            }`}
          >
            <Monitor size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDeviceView('tablet')}
            className={`p-2 rounded-lg transition-colors ${
              deviceView === 'tablet'
                ? 'bg-[#6c63ff] text-white'
                : 'glass hover:bg-white/10'
            }`}
          >
            <Tablet size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDeviceView('mobile')}
            className={`p-2 rounded-lg transition-colors ${
              deviceView === 'mobile'
                ? 'bg-[#6c63ff] text-white'
                : 'glass hover:bg-white/10'
            }`}
          >
            <Smartphone size={18} />
          </motion.button>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={refreshPreview}
          className="p-2 glass rounded-lg hover:bg-white/10"
        >
          <RefreshCw size={18} />
        </motion.button>
      </div>
      
      <div className="flex-1 p-4 bg-black/20 overflow-auto">
        <div className={getDeviceStyles(deviceView).container}>
          <motion.div
            animate={{ scale: [0.98, 1] }}
            transition={{ duration: 0.3 }}
            className={getDeviceStyles(deviceView).frame}
          >
            {code ? (
              <iframe
                ref={iframeRef}
                srcDoc={code}
                title="Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin"
              />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <Monitor size={48} className="mx-auto mb-4 opacity-50" />
                  <p>No preview available yet</p>
                  <p className="text-sm mt-2">Start by describing your website</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default PreviewPanel;