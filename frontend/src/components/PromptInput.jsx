import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Wand2, X } from 'lucide-react';

const promptSuggestions = [
  "Add dark mode toggle",
  "Make it mobile responsive",
  "Add smooth animations",
  "Add a contact form",
  "Change to minimalist theme",
  "Add a hero section",
  "Make navbar sticky"
];

function PromptInput({ onSubmit, isLoading }) {
  const [prompt, setPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef(null);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt);
      setPrompt('');
    }
  };
  
  const handleSuggestionClick = (suggestion) => {
    setPrompt(suggestion);
  };

  const convertImageToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Create canvas to compress image
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Set max dimensions
          const maxWidth = 800;
          const maxHeight = 800;
          let width = img.width;
          let height = img.height;
          
          // Calculate new dimensions
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          // Draw and compress image
          ctx.drawImage(img, 0, 0, width, height);
          
          // Convert to base64 with compression
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please upload a valid image file');
      return;
    }

    try {
      const base64Image = await convertImageToBase64(file);
      setUploadedImage(file);
      setImagePreview(base64Image);
      
      // Auto-analyze the image
      await analyzeImage(base64Image);
    } catch (error) {
      console.error('Error processing image:', error);
      alert('Error processing image. Please try again.');
    }
  };

  const analyzeImage = async (base64Image) => {
    setIsAnalyzing(true);
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      
      const response = await fetch(`${API_URL}/api/generate-from-image`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_data: base64Image
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let analyzedPrompt = '';
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            try {
              const parsed = JSON.parse(data);
              
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              
              if (parsed.token) {
                analyzedPrompt += parsed.token;
              }
              
              if (parsed.done && parsed.fullCode) {
                analyzedPrompt = parsed.fullCode.trim();
                // Clean up any markdown formatting
                if (analyzedPrompt.includes('```')) {
                  const lines = analyzedPrompt.split('\n');
                  analyzedPrompt = lines.filter(line => !line.includes('```')).join('\n').trim();
                }
                break;
              }
            } catch (e) {
              console.error('Error parsing analysis data:', e);
            }
          }
        }
      }
      
      if (analyzedPrompt) {
        setPrompt(analyzedPrompt);
        setIsHighlighted(true);
        setTimeout(() => setIsHighlighted(false), 2000);
      }
      
    } catch (error) {
      console.error('Image analysis error:', error);
      alert('Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file);
    }
  };


  const removeImage = () => {
    setUploadedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleEnhance = async () => {
    if (!prompt.trim() || isEnhancing || isLoading) return;
    
    setIsEnhancing(true);
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      
      const response = await fetch(`${API_URL}/api/enhance-prompt`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to enhance prompt');
      }
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let enhancedPrompt = '';
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            try {
              const parsed = JSON.parse(data);
              
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              
              if (parsed.token) {
                enhancedPrompt += parsed.token;
              }
              
              if (parsed.done && parsed.fullCode) {
                enhancedPrompt = parsed.fullCode.trim();
                // Clean up any markdown formatting or extra text
                if (enhancedPrompt.includes('```')) {
                  const lines = enhancedPrompt.split('\n');
                  enhancedPrompt = lines.filter(line => !line.includes('```')).join('\n').trim();
                }
                break;
              }
            } catch (e) {
              console.error('Error parsing enhancement data:', e);
            }
          }
        }
      }
      
      if (enhancedPrompt) {
        setPrompt(enhancedPrompt);
        setIsHighlighted(true);
        setTimeout(() => setIsHighlighted(false), 2000);
      }
      
    } catch (error) {
      console.error('Enhancement error:', error);
    } finally {
      setIsEnhancing(false);
    }
  };
  
  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="glass border-t border-white/10 p-4"
    >
      {/* Image Upload Area */}
      <AnimatePresence>
        {imagePreview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-3 bg-white/5 border border-white/10 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <img 
                src={imagePreview} 
                alt="Uploaded design" 
                className="w-16 h-16 object-cover rounded-lg border border-white/20"
              />
              <div className="flex-1">
                <p className="text-sm text-white/80">
                  {uploadedImage?.name}
                </p>
                <p className="text-xs text-white/50">
                  {isAnalyzing ? 'Analyzing image...' : 'Image analyzed and prompt generated'}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={removeImage}
                className="p-1 text-white/50 hover:text-white/80"
              >
                <X size={16} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="flex gap-3 mb-3">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          className="hidden"
        />
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading || isEnhancing || isAnalyzing}
          className="px-3 py-3 bg-white/5 hover:bg-white/10 border border-white/10 
                   text-white rounded-lg flex items-center
                   disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          title="Upload image"
        >
          <span className="text-lg">📎</span>
        </motion.button>
        
        <div className="flex-1 relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your website or request changes..."
            disabled={isLoading || isEnhancing}
            className={`w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg 
                     text-white placeholder-white/40 focus:outline-none focus:border-[#6c63ff]
                     transition-all duration-300 disabled:opacity-50 ${
                       isHighlighted 
                         ? 'border-yellow-400 bg-yellow-400/10 shadow-lg shadow-yellow-400/20' 
                         : ''
                     }`}
          />
          <Sparkles className="absolute right-3 top-3.5 text-white/20" size={20} />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={handleEnhance}
          disabled={!prompt.trim() || isLoading || isEnhancing}
          className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 
                   text-white rounded-lg font-medium flex items-center gap-2
                   disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          title="Enhance prompt with AI"
        >
          <motion.div
            animate={isEnhancing ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 1, repeat: isEnhancing ? Infinity : 0, ease: "linear" }}
          >
            <Wand2 size={18} />
          </motion.div>
          {isEnhancing ? 'Enhancing...' : '✨'}
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={!prompt.trim() || isLoading || isEnhancing}
          className="px-6 py-3 bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] 
                   text-white rounded-lg font-medium flex items-center gap-2
                   disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        >
          <Send size={18} />
          {isLoading ? 'Generating...' : 'Generate'}
        </motion.button>
      </form>
      

      <div className="flex flex-wrap gap-2">
        {promptSuggestions.map((suggestion, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSuggestionClick(suggestion)}
            className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 
                     rounded-full hover:bg-white/10 hover:border-[#6c63ff] 
                     transition-colors text-white/70 hover:text-white"
          >
            {suggestion}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

export default PromptInput;