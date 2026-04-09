import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Clock, GitBranch, Code, ChevronUp, ChevronDown, RefreshCw } from 'lucide-react';

function VersionHistory({ versions, activeVersion, onVersionSelect }) {
  const historyContainerRef = useRef(null);
  
  const scrollToTop = () => {
    if (historyContainerRef.current) {
      historyContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  
  const scrollToBottom = () => {
    if (historyContainerRef.current) {
      historyContainerRef.current.scrollTo({ 
        top: historyContainerRef.current.scrollHeight, 
        behavior: 'smooth' 
      });
    }
  };
  
  const refreshHistory = () => {
    // Force re-render by scrolling to top
    scrollToTop();
  };
  
  const calculateDiff = (version) => {
    if (!version.code) return 0;
    const lines = version.code.split('\n').length;
    return lines;
  };
  
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white/80">
            <GitBranch size={20} />
            <h3 className="font-semibold">Version History</h3>
          </div>
          {versions.length > 0 && (
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToTop}
                className="p-2 glass rounded-lg hover:bg-white/10 text-white"
                title="Scroll to top"
              >
                <ChevronUp size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToBottom}
                className="p-2 glass rounded-lg hover:bg-white/10 text-white"
                title="Scroll to bottom"
              >
                <ChevronDown size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={refreshHistory}
                className="p-2 glass rounded-lg hover:bg-white/10 text-white"
                title="Refresh"
              >
                <RefreshCw size={16} />
              </motion.button>
            </div>
          )}
        </div>
      </div>
      
      <div ref={historyContainerRef} className="flex-1 overflow-y-auto p-4">
        {versions.length === 0 ? (
          <div className="text-white/40 text-sm text-center py-8">
            No versions yet. Start generating!
          </div>
        ) : (
          <div className="space-y-3">
            {versions.map((version, index) => (
              <motion.div
                key={version.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onVersionSelect(version.id)}
                className={`p-4 rounded-lg cursor-pointer transition-all ${
                  activeVersion === version.id
                    ? 'glass border-2 border-[#6c63ff]'
                    : 'glass-dark hover:bg-white/5'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-[#6c63ff]/20 rounded">
                      <Code size={14} className="text-[#6c63ff]" />
                    </div>
                    <span className="font-medium">v{version.id}</span>
                  </div>
                  {activeVersion === version.id && (
                    <span className="px-2 py-0.5 bg-[#00d4aa]/20 text-[#00d4aa] text-xs rounded-full">
                      Active
                    </span>
                  )}
                </div>
                
                <div className="text-sm text-white/70 mb-2 line-clamp-2">
                  {version.prompt}
                </div>
                
                <div className="flex items-center justify-between text-xs text-white/50">
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    {version.timestamp}
                  </div>
                  <div className="flex items-center gap-1">
                    <Code size={12} />
                    {calculateDiff(version)} lines
                  </div>
                </div>
                
                {index > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/10">
                    <span className="text-xs text-[#00d4aa]">
                      +{Math.abs(calculateDiff(version) - calculateDiff(versions[index - 1]))} lines changed
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default VersionHistory;