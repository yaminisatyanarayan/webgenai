import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.jsx';
import { projectsAPI, generationAPI } from '../lib/api';
import VersionHistorySidebar from '../components/VersionHistorySidebar';
import PreviewPanel from '../components/PreviewPanel';
import CodePanel from '../components/CodePanel';
import VersionHistory from '../components/VersionHistory';
import BuildingAnimation from '../components/BuildingAnimation';
import PromptInput from '../components/PromptInput';
import DeploymentModal from '../components/DeploymentModal';

function EditorPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('preview');
  const [deviceView, setDeviceView] = useState('desktop');
  const [isBuilding, setIsBuilding] = useState(false);
  const [streamedCode, setStreamedCode] = useState('');
  const [buildProgress, setBuildProgress] = useState(0);
  const [currentCode, setCurrentCode] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [versions, setVersions] = useState([]);
  const [activeVersion, setActiveVersion] = useState(null);
  const [currentProject, setCurrentProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projectName, setProjectName] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [showDeploymentModal, setShowDeploymentModal] = useState(false);

  useEffect(() => {
    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  useEffect(() => {
    // Auto-generate if coming from template selection
    const template = location.state?.template;
    const autoGenerate = location.state?.autoGenerate;
    
    if (template && autoGenerate && currentProject && !currentCode) {
      setTimeout(() => {
        handleGenerate(template.prompt);
      }, 1000);
    }
  }, [currentProject, location.state]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const project = await projectsAPI.getById(projectId);
      setCurrentProject(project);
      setProjectName(project.name);
      
      if (project.versions && project.versions.length > 0) {
        const latestVersion = project.versions[0];
        setCurrentCode(latestVersion.code || '');
        setVersions(project.versions);
        setActiveVersion(latestVersion.id);
      } else {
        setCurrentCode('');
        setVersions([]);
        setActiveVersion(null);
      }
    } catch (error) {
      console.error('Failed to load project:', error);
      toast.error('Failed to load project');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (prompt) => {
    setIsBuilding(true);
    setStreamedCode('');
    setBuildProgress(0);
    
    try {
      const response = await generationAPI.generate({
        prompt,
        conversationHistory,
        currentCode,
        projectId
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate website');
      }
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullCode = '';
      let tokenCount = 0;
      const estimatedTokens = 2000;
      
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
                fullCode += parsed.token;
                setStreamedCode(fullCode);
                tokenCount++;
                setBuildProgress(Math.min((tokenCount / estimatedTokens) * 100, 95));
              }
              
              if (parsed.done && parsed.fullCode) {
                setBuildProgress(100);
                const finalCode = parsed.fullCode;
                setCurrentCode(finalCode);
                
                const newMessage = {
                  role: 'user',
                  content: prompt,
                  timestamp: new Date().toLocaleTimeString()
                };
                
                setConversationHistory([...conversationHistory, newMessage]);

                // Version is automatically saved by backend, reload project to get latest versions
                setTimeout(async () => {
                  setIsBuilding(false);
                  setStreamedCode('');
                  setBuildProgress(0);
                  
                  // Reload project to get the newly saved version
                  await loadProject();
                }, 500);
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast.error(error.message || 'Failed to generate website');
      setIsBuilding(false);
    }
  };
  
  const handleVersionSelect = useCallback((versionId) => {
    const version = versions.find(v => v.id === versionId);
    if (version) {
      setCurrentCode(version.code);
      setActiveVersion(versionId);
      setActiveTab('preview');
    }
  }, [versions]);

  const handleProjectNameSave = async () => {
    if (projectName.trim() && projectName !== currentProject?.name) {
      try {
        await projectsAPI.update(projectId, { name: projectName.trim() });
        setCurrentProject({ ...currentProject, name: projectName.trim() });
        toast.success('Project name updated!');
      } catch (error) {
        console.error('Failed to update project name:', error);
        toast.error('Failed to update project name');
        setProjectName(currentProject?.name || '');
      }
    }
    setIsEditingName(false);
  };

  const handleExport = () => {
    if (!currentCode) {
      toast.error('No code to export');
      return;
    }
    
    const blob = new Blob([currentCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProject?.name || 'website'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Website exported successfully!');
  };

  const tabContent = {
    preview: <PreviewPanel code={currentCode || streamedCode} deviceView={deviceView} setDeviceView={setDeviceView} isDarkMode={true} />,
    code: <CodePanel code={currentCode || streamedCode} isDarkMode={true} />,
    history: <VersionHistory versions={versions} activeVersion={activeVersion} onVersionSelect={handleVersionSelect} isDarkMode={true} />
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0f] text-white">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#6c63ff] border-t-transparent rounded-full mx-auto mb-4 animate-spin" />
          <p>Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0f] text-white">
      <Toaster position="top-right" />
      
      {/* Top Navigation Bar */}
      <nav className="bg-gradient-to-r from-[#0f0f1a] to-[#1a1a2e] border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left: Back Button */}
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </button>

          {/* Center: Project Name */}
          <div className="flex-1 flex justify-center">
            {isEditingName ? (
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleProjectNameSave();
                  if (e.key === 'Escape') {
                    setProjectName(currentProject?.name || '');
                    setIsEditingName(false);
                  }
                }}
                onBlur={handleProjectNameSave}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-white text-lg font-semibold focus:outline-none focus:border-[#6c63ff] transition-colors text-center max-w-md"
                autoFocus
              />
            ) : (
              <h1
                onClick={() => setIsEditingName(true)}
                className="text-lg font-semibold cursor-pointer hover:text-[#6c63ff] transition-colors px-3 py-1 rounded"
                title="Click to edit project name"
              >
                {currentProject?.name || 'Untitled Project'}
              </h1>
            )}
          </div>

          {/* Right: Deploy, Export & Version Info */}
          <div className="flex items-center gap-4">
            {activeVersion && (
              <span className="text-sm text-gray-400 bg-white/10 px-3 py-1 rounded-full">
                v{versions.findIndex(v => v.id === activeVersion) + 1}
              </span>
            )}
            <button
              onClick={() => setShowDeploymentModal(true)}
              disabled={!currentCode}
              className="bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Deploy
            </button>
            <button
              onClick={handleExport}
              disabled={!currentCode}
              className="bg-white/10 hover:bg-white/20 disabled:bg-gray-800 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300 disabled:cursor-not-allowed border border-white/20"
            >
              Export
            </button>
          </div>
        </div>
      </nav>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Version History */}
        <VersionHistorySidebar 
          versions={versions}
          activeVersion={activeVersion}
          onVersionSelect={handleVersionSelect}
          isDarkMode={true}
        />
        
        <div className="flex-1 flex flex-col">
          {/* Tab Navigation */}
          <div className="flex border-b border-white/10 bg-[#0f0f1a]">
            {['preview', 'code', 'history'].map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ y: -2 }}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 capitalize font-medium transition-colors relative ${
                  activeTab === tab
                    ? 'text-white'
                    : 'text-white/50 hover:text-white/80'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#6c63ff] to-[#00d4aa]"
                  />
                )}
              </motion.button>
            ))}
          </div>
          
          {/* Main Content Area */}
          <div className="flex-1 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {tabContent[activeTab]}
              </motion.div>
            </AnimatePresence>
            
            {/* Building Animation Overlay */}
            <BuildingAnimation
              isBuilding={isBuilding}
              streamedCode={streamedCode}
              progress={buildProgress}
              isDarkMode={true}
            />
          </div>
        </div>
      </div>
      
      {/* Bottom: Prompt Input */}
      <PromptInput 
        onSubmit={handleGenerate} 
        isLoading={isBuilding} 
        isDarkMode={true}
        placeholder={currentCode ? "Describe changes you'd like to make..." : "Describe the website you want to create..."}
      />
      
      {/* Deployment Modal */}
      <DeploymentModal
        isOpen={showDeploymentModal}
        onClose={() => setShowDeploymentModal(false)}
        isDarkMode={true}
        htmlContent={currentCode}
        projectName={projectName || 'webgenai-project'}
      />
    </div>
  );
}

export default EditorPage;