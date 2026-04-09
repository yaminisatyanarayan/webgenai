import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Download, Check, ChevronUp, ChevronDown } from 'lucide-react';

function CodePanel({ code }) {
  const [copied, setCopied] = useState(false);
  const codeContainerRef = useRef(null);
  
  const scrollToTop = () => {
    if (codeContainerRef.current) {
      codeContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  
  const scrollToBottom = () => {
    if (codeContainerRef.current) {
      codeContainerRef.current.scrollTo({ 
        top: codeContainerRef.current.scrollHeight, 
        behavior: 'smooth' 
      });
    }
  };
  
  const copyToClipboard = async () => {
    if (!code) return;
    
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = code;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const downloadCode = () => {
    if (!code) return;
    
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webgenai-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const getLinesCount = () => {
    return code ? code.split('\n').length : 0;
  };
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#1a1a1a] dark:bg-[#1a1a1a]">
        <div className="text-sm text-white/60 dark:text-white/60">
          {getLinesCount()} lines of code
        </div>
        <div className="flex gap-2">
          {code && (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToTop}
                className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-white dark:bg-white/5 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                title="Scroll to top"
              >
                <ChevronUp size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToBottom}
                className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-white dark:bg-white/5 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                title="Scroll to bottom"
              >
                <ChevronDown size={16} />
              </motion.button>
              <div className="w-px h-6 bg-white/20 mx-2" />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={copyToClipboard}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  copied 
                    ? 'bg-green-500/20 border border-green-500/30 text-green-400' 
                    : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white dark:bg-white/5 dark:border-white/10 dark:text-white dark:hover:bg-white/10'
                }`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied ✓' : 'Copy'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={downloadCode}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#6c63ff] text-white rounded-lg hover:bg-[#5a52dd] text-sm"
              >
                <Download size={16} />
                Download
              </motion.button>
            </>
          )}
        </div>
      </div>
      
      <div ref={codeContainerRef} className="flex-1 overflow-auto bg-[#0d0d0d] dark:bg-[#0d0d0d]">
        {code ? (
          <SyntaxHighlighter
            language="html"
            style={oneDark}
            showLineNumbers
            customStyle={{
              margin: 0,
              padding: '1.5rem',
              background: 'transparent',
              fontSize: '14px',
              fontFamily: "'JetBrains Mono', monospace"
            }}
          >
            {code}
          </SyntaxHighlighter>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-4">&lt;/&gt;</div>
              <p>No code generated yet</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CodePanel;