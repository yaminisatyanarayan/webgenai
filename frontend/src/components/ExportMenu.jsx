import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

function ExportMenu({ code, projectName = 'website' }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const extractAssets = (html) => {
    const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
    const scriptMatch = html.match(/<script[^>]*>([\s\S]*?)<\/script>/gi);
    
    let css = '';
    let js = '';
    
    if (styleMatch) {
      css = styleMatch.map(tag => 
        tag.replace(/<\/?style[^>]*>/gi, '')
      ).join('\n\n');
    }
    
    if (scriptMatch) {
      js = scriptMatch.map(tag => 
        tag.replace(/<\/?script[^>]*>/gi, '')
      ).join('\n\n');
    }
    
    // Create clean HTML with external references
    let cleanHtml = html;
    if (styleMatch) {
      cleanHtml = cleanHtml.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
    }
    if (scriptMatch) {
      cleanHtml = cleanHtml.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    }
    
    // Add references to external files in head
    const headEndIndex = cleanHtml.indexOf('</head>');
    if (headEndIndex !== -1 && css) {
      const linkTag = '    <link rel="stylesheet" href="style.css">\n';
      cleanHtml = cleanHtml.slice(0, headEndIndex) + linkTag + cleanHtml.slice(headEndIndex);
    }
    
    // Add script reference before closing body
    const bodyEndIndex = cleanHtml.lastIndexOf('</body>');
    if (bodyEndIndex !== -1 && js) {
      const scriptTag = '    <script src="script.js"></script>\n';
      cleanHtml = cleanHtml.slice(0, bodyEndIndex) + scriptTag + cleanHtml.slice(bodyEndIndex);
    }
    
    return { html: cleanHtml, css, js };
  };

  const handleDownloadHTML = () => {
    if (!code) {
      toast.error('No code to export');
      return;
    }
    
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('HTML file downloaded successfully!');
    setIsOpen(false);
  };

  const handleDownloadZip = async () => {
    if (!code) {
      toast.error('No code to export');
      return;
    }
    
    try {
      const zip = new JSZip();
      const { html, css, js } = extractAssets(code);
      
      // Add files to zip
      zip.file('index.html', html);
      if (css) {
        zip.file('style.css', css);
      }
      if (js) {
        zip.file('script.js', js);
      }
      
      // Add a simple README
      const readme = `# ${projectName}

Generated with WebGenAI

## Files:
- index.html - Main HTML structure
${css ? '- style.css - Stylesheet\n' : ''}${js ? '- script.js - JavaScript code\n' : ''}

## Usage:
Simply open index.html in your web browser to view the website.
`;
      zip.file('README.md', readme);
      
      // Generate and download zip
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${projectName}.zip`);
      
      toast.success('ZIP file downloaded successfully!');
      setIsOpen(false);
    } catch (error) {
      console.error('Error creating zip:', error);
      toast.error('Failed to create ZIP file');
    }
  };

  const handleCopyCode = async () => {
    if (!code) {
      toast.error('No code to copy');
      return;
    }
    
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Code copied to clipboard!');
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy code');
    }
  };

  const menuItems = [
    {
      icon: '📄',
      label: 'Download as .html',
      description: 'Download full HTML file',
      action: handleDownloadHTML
    },
    {
      icon: '📦',
      label: 'Download as .zip',
      description: 'HTML, CSS, JS separated',
      action: handleDownloadZip
    },
    {
      icon: '📋',
      label: 'Copy code',
      description: 'Copy to clipboard',
      action: handleCopyCode
    }
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={!code}
        className="flex items-center gap-2 bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300 disabled:cursor-not-allowed"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export
        <svg 
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 mt-2 w-64 bg-[#1a1a2e] border border-white/10 rounded-lg shadow-xl overflow-hidden z-50"
          >
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={item.action}
                className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors border-b border-white/5 last:border-0 group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-white font-medium">{item.label}</p>
                    <p className="text-white/60 text-xs mt-0.5">{item.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ExportMenu;