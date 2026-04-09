import { motion } from 'framer-motion';
import { MessageSquare, User, Bot } from 'lucide-react';

function ChatPanel({ conversationHistory, activeVersion, onVersionClick }) {
  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className="w-80 glass border-r border-white/10 flex flex-col h-full"
    >
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2 text-white/80">
          <MessageSquare size={20} />
          <h2 className="font-semibold">Chat History</h2>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {conversationHistory.length === 0 ? (
          <div className="text-white/40 text-sm text-center py-8">
            No conversation yet. Start by describing the website you want to create!
          </div>
        ) : (
          conversationHistory.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onVersionClick(index + 1)}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                activeVersion === index + 1
                  ? 'bg-[#6c63ff]/20 border border-[#6c63ff]/30'
                  : 'glass-dark hover:bg-white/5'
              }`}
            >
              <div className="flex items-start gap-2 mb-2">
                <div className={`p-1 rounded ${
                  item.role === 'user' ? 'bg-blue-500/20' : 'bg-green-500/20'
                }`}>
                  {item.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className="flex-1">
                  <div className="text-xs text-white/50 mb-1">
                    v{index + 1} • {item.timestamp}
                  </div>
                  <div className="text-sm text-white/90 line-clamp-2">
                    {item.content}
                  </div>
                  {item.changes && (
                    <div className="mt-1 text-xs text-[#00d4aa]">
                      {item.changes}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}

export default ChatPanel;