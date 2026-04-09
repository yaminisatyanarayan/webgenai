import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { projectsAPI } from '../lib/api.js';
import { templates } from '../data/templates.js';
import TemplateCard from '../components/TemplateCard.jsx';

function NewProjectPage() {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handleStartFromScratch = async () => {
    const projectName = prompt('Enter project name:');
    if (!projectName) return;

    try {
      setIsCreating(true);
      const project = await projectsAPI.create({ name: projectName.trim() });
      navigate(`/editor/${project.id}`);
      toast.success('Project created successfully!');
    } catch (error) {
      console.error('Failed to create project:', error);
      toast.error('Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  const handleBrowseTemplates = () => {
    setSelectedOption('templates');
    setShowTemplates(true);
  };

  const handleTemplateSelect = async (template) => {
    const projectName = prompt(`Enter project name for ${template.name} template:`) || `${template.name} Project`;
    
    try {
      setIsCreating(true);
      const project = await projectsAPI.create({ 
        name: projectName.trim(),
        template: template.name
      });
      
      // Navigate to editor with template data
      navigate(`/editor/${project.id}`, { 
        state: { 
          template: template,
          autoGenerate: true 
        } 
      });
      toast.success('Project created with template!');
    } catch (error) {
      console.error('Failed to create project:', error);
      toast.error('Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  const handleBack = () => {
    if (showTemplates) {
      setShowTemplates(false);
      setSelectedOption(null);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-gradient-to-r from-[#0f0f1a] to-[#1a1a2e]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            <h1 className="text-2xl font-bold">
              {showTemplates ? 'Choose a Template' : 'Start a New Project'}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!showTemplates ? (
            <motion.div
              key="options"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl mx-auto"
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-4">
                  How would you like to <span className="bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] bg-clip-text text-transparent">start</span>?
                </h2>
                <p className="text-xl text-gray-400">
                  Choose your preferred way to begin creating your website
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Start from Scratch */}
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all duration-300 group cursor-pointer"
                  onClick={handleStartFromScratch}
                >
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-[#6c63ff] to-[#00d4aa] rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold mb-4">🚀 Start from Scratch</h3>
                    <p className="text-gray-400 mb-8 leading-relaxed">
                      Describe your website and let AI build it from the ground up. Perfect for unique ideas and custom requirements.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={isCreating}
                      className="bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] text-white font-semibold px-8 py-3 rounded-xl transition-all duration-300 disabled:opacity-50"
                    >
                      {isCreating ? 'Creating...' : 'Start Building'}
                    </motion.button>
                  </div>
                </motion.div>

                {/* Choose Template */}
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all duration-300 group cursor-pointer"
                  onClick={handleBrowseTemplates}
                >
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-[#00d4aa] to-[#6c63ff] rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold mb-4">🎨 Start from a Template</h3>
                    <p className="text-gray-400 mb-8 leading-relaxed">
                      Pick a pre-built design and customize it to your needs. Great for getting started quickly with proven designs.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-gradient-to-r from-[#00d4aa] to-[#6c63ff] hover:from-[#00c4a0] hover:to-[#5b56f0] text-white font-semibold px-8 py-3 rounded-xl transition-all duration-300"
                    >
                      Browse Templates
                    </motion.button>
                  </div>
                </motion.div>
              </div>

              {/* Statistics */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
              >
                <div className="text-center">
                  <div className="text-3xl font-bold text-[#6c63ff] mb-2">12</div>
                  <div className="text-gray-400">Professional Templates</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-[#00d4aa] mb-2">∞</div>
                  <div className="text-gray-400">Customization Options</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-[#6c63ff] mb-2">⚡</div>
                  <div className="text-gray-400">AI-Powered Generation</div>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="templates"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">
                  Choose Your <span className="bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] bg-clip-text text-transparent">Template</span>
                </h2>
                <p className="text-xl text-gray-400">
                  Select a template that matches your vision and we'll customize it for you
                </p>
              </div>

              {/* Template Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {templates.map((template, index) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onSelect={handleTemplateSelect}
                    index={index}
                  />
                ))}
              </div>

              {/* Loading State */}
              {isCreating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
                >
                  <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] rounded-2xl p-8 border border-white/10 text-center">
                    <div className="w-12 h-12 border-2 border-[#6c63ff] border-t-transparent rounded-full mx-auto mb-4 animate-spin" />
                    <h3 className="text-xl font-semibold mb-2">Creating Your Project</h3>
                    <p className="text-gray-400">Setting up your template and workspace...</p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default NewProjectPage;