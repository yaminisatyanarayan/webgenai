import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Sparkles } from 'lucide-react';

const statusMessages = [
  "🧠 Thinking about your layout...",
  "🎨 Designing the color scheme...",
  "⚙️ Writing component logic...",
  "✨ Adding finishing touches...",
  "🚀 Almost ready..."
];

function BuildingAnimation({ isBuilding, streamedCode, progress }) {
  const [currentMessage, setCurrentMessage] = useState(0);
  
  useEffect(() => {
    if (!isBuilding) return;
    
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % statusMessages.length);
    }, 2000);
    
    return () => clearInterval(interval);
  }, [isBuilding]);
  
  if (!isBuilding) return null;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass rounded-2xl p-8 max-w-2xl w-full mx-4"
        >
          <div className="flex items-center justify-center mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Code2 size={48} className="text-[#6c63ff]" />
            </motion.div>
          </div>
          
          <h2 className="text-2xl font-bold text-center mb-2">Building Your Website</h2>
          
          <motion.div
            key={currentMessage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center text-white/70 mb-6"
          >
            {statusMessages[currentMessage]}
          </motion.div>
          
          <div className="mb-6">
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-[#6c63ff] to-[#00d4aa]"
              />
            </div>
            <div className="text-xs text-white/50 text-center mt-2">
              {progress}% Complete
            </div>
          </div>
          
          {streamedCode && (
            <div className="bg-black/50 rounded-lg p-4 max-h-48 overflow-hidden relative">
              <div className="font-mono text-xs text-green-400 whitespace-pre-wrap code-editor-loading">
                {streamedCode.slice(-500)}
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/80 to-transparent" />
            </div>
          )}
          
          <div className="flex justify-center mt-6">
            <div className="flex gap-2">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.2
                  }}
                  className="w-2 h-2 bg-[#6c63ff] rounded-full"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default BuildingAnimation;