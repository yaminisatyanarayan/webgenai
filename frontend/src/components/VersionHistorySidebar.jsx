import { motion } from 'framer-motion';
import { Clock, GitBranch, Plus, Minus } from 'lucide-react';

function VersionHistorySidebar({ versions, activeVersion, onVersionSelect, isDarkMode }) {
  const getLineCount = (code) => {
    return code ? code.split('\n').length : 0;
  };

  const getDiffBadge = (version, index) => {
    if (index === 0) return null;
    
    const currentLines = getLineCount(version.code);
    const previousLines = getLineCount(versions[index - 1].code);
    const diff = currentLines - previousLines;
    
    if (diff === 0) return null;
    
    const isPositive = diff > 0;
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${
        isPositive 
          ? 'bg-green-500/20 text-green-400' 
          : 'bg-red-500/20 text-red-400'
      }`}>
        {isPositive ? <Plus size={10} /> : <Minus size={10} />}
        {Math.abs(diff)} lines
      </span>
    );
  };

  const truncatePrompt = (prompt, maxLength = 50) => {
    return prompt.length > maxLength ? prompt.substring(0, maxLength) + '...' : prompt;
  };

  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className={`w-80 border-r flex flex-col h-full ${
        isDarkMode 
          ? 'bg-white/5 border-white/10 backdrop-blur-sm' 
          : 'bg-gray-50 border-gray-200'
      }`}
    >
      <div className={`p-4 border-b ${
        isDarkMode ? 'border-white/10' : 'border-gray-200'
      }`}>
        <div className="flex items-center gap-2">
          <GitBranch size={20} className="text-[#6c63ff]" />
          <h2 className={`font-semibold ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Version History
          </h2>
          {versions.length > 0 && (
            <span className={`px-2 py-1 text-xs rounded-full ${
              isDarkMode 
                ? 'bg-white/10 text-white/60' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {versions.length}
            </span>
          )}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {versions.length === 0 ? (
          <div className={`text-center py-8 ${
            isDarkMode ? 'text-white/40' : 'text-gray-400'
          }`}>
            <GitBranch size={32} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm">No versions yet</p>
            <p className="text-xs mt-1">Start generating to see versions here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {versions.map((version, index) => (
              <motion.div
                key={version.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onVersionSelect(version.id)}
                className={`p-3 rounded-lg cursor-pointer transition-all group ${
                  activeVersion === version.id
                    ? isDarkMode
                      ? 'bg-[#6c63ff]/20 border-2 border-[#6c63ff]/50'
                      : 'bg-blue-50 border-2 border-blue-200'
                    : isDarkMode
                      ? 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-[#6c63ff]/30'
                      : 'bg-white border border-gray-200 hover:bg-gray-50 hover:border-blue-200'
                }`}
              >
                {/* Version Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm ${
                      activeVersion === version.id
                        ? 'text-[#6c63ff]'
                        : isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      v{version.id}
                    </span>
                    {activeVersion === version.id && (
                      <span className="px-2 py-0.5 text-xs bg-[#6c63ff] text-white rounded-full">
                        Active
                      </span>
                    )}
                  </div>
                  {getDiffBadge(version, index)}
                </div>

                {/* Prompt Preview */}
                <div className={`text-sm mb-2 ${
                  isDarkMode ? 'text-white/80' : 'text-gray-700'
                }`}>
                  {truncatePrompt(version.prompt)}
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs">
                  <div className={`flex items-center gap-1 ${
                    isDarkMode ? 'text-white/50' : 'text-gray-500'
                  }`}>
                    <Clock size={12} />
                    {version.timestamp}
                  </div>
                  <div className={`${
                    isDarkMode ? 'text-white/50' : 'text-gray-500'
                  }`}>
                    {getLineCount(version.code)} lines
                  </div>
                </div>

                {/* Hover Effect */}
                <motion.div
                  initial={false}
                  animate={{
                    scale: activeVersion === version.id ? 1 : 0,
                    opacity: activeVersion === version.id ? 1 : 0
                  }}
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#6c63ff]/10 to-[#00d4aa]/10 pointer-events-none"
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default VersionHistorySidebar;