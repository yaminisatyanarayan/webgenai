import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { projectsAPI, versionsAPI, generationAPI } from './lib/api';
import NewTopBar from './components/NewTopBar';
import TemplateLibrary from './components/TemplateLibrary';
import VersionHistorySidebar from './components/VersionHistorySidebar';
import PreviewPanel from './components/PreviewPanel';
import CodePanel from './components/CodePanel';
import VersionHistory from './components/VersionHistory';
import BuildingAnimation from './components/BuildingAnimation';
import PromptInput from './components/PromptInput';
import AuthButton from './components/AuthButton';
import NewProjectDashboard from './components/NewProjectDashboard';

function AppContent() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('preview');
  const [deviceView, setDeviceView] = useState('desktop');
  const [isBuilding, setIsBuilding] = useState(false);
  const [streamedCode, setStreamedCode] = useState('');
  const [buildProgress, setBuildProgress] = useState(0);
  const [currentCode, setCurrentCode] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [versions, setVersions] = useState([]);
  const [activeVersion, setActiveVersion] = useState(null);
  const [showTemplates, setShowTemplates] = useState(true);
  
  // Project states
  const [showDashboard, setShowDashboard] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };
  
  useEffect(() => {
    // Apply theme class to html element
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  // Auth state management
  useEffect(() => {
    if (isAuthenticated && user) {
      setShowDashboard(true);
      setShowTemplates(false);
    } else {
      setShowDashboard(false);
      setCurrentProject(null);
      setShowTemplates(true);
    }
  }, [isAuthenticated, user]);

  // Project management functions
  const handleNewProject = async () => {
    if (!isAuthenticated) return;

    const projectName = prompt('Enter project name:');
    if (!projectName) return;

    try {
      const project = await projectsAPI.create({ name: projectName });
      setCurrentProject(project);
      setShowDashboard(false);
      setShowTemplates(true);
      setCurrentCode('');
      setVersions([]);
      setConversationHistory([]);
      toast.success('New project created!', { className: 'custom-toast' });
    } catch (error) {
      console.error('Failed to create project:', error);
      toast.error('Failed to create project', { className: 'custom-toast' });
    }
  };

  const handleOpenProject = async (project) => {
    try {
      const projectWithVersions = await projectsAPI.getById(project.id);
      setCurrentProject(projectWithVersions);
      
      // Load the latest version if available
      if (projectWithVersions.versions && projectWithVersions.versions.length > 0) {
        const latestVersion = projectWithVersions.versions[0];
        setCurrentCode(latestVersion.code || '');
        setVersions(projectWithVersions.versions);
        setActiveVersion(latestVersion.id);
      } else {
        setCurrentCode('');
        setVersions([]);
        setActiveVersion(null);
      }
      
      setShowDashboard(false);
      setShowTemplates(false);
      setActiveTab('preview');
      toast.success(`Opened "${project.name}"`, { className: 'custom-toast' });
    } catch (error) {
      console.error('Failed to open project:', error);
      toast.error('Failed to open project', { className: 'custom-toast' });
    }
  };

  const handleBackToDashboard = () => {
    if (isAuthenticated) {
      setShowDashboard(true);
      setCurrentProject(null);
      setShowTemplates(false);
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
        currentCode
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

                // Auto-save to backend if user is logged in and has a current project
                if (isAuthenticated && currentProject) {
                  try {
                    const versionNumber = versions.length + 1;
                    const lineCount = finalCode.split('\n').length;
                    
                    const savedVersion = await versionsAPI.create(currentProject.id, {
                      prompt,
                      code: finalCode,
                      version_number: versionNumber,
                      line_count: lineCount
                    });

                    const newVersion = {
                      ...savedVersion,
                      timestamp: new Date(savedVersion.created_at).toLocaleTimeString(),
                      conversationHistory: [...conversationHistory, newMessage]
                    };
                    
                    setVersions([newVersion, ...versions]);
                    setActiveVersion(savedVersion.id);
                    
                    console.log('Project auto-saved to backend');
                  } catch (error) {
                    console.error('Auto-save failed:', error);
                    // Still create local version if save fails
                    const newVersion = {
                      id: Date.now(), // temporary ID
                      prompt,
                      code: finalCode,
                      timestamp: new Date().toLocaleTimeString(),
                      conversationHistory: [...conversationHistory, newMessage]
                    };
                    
                    setVersions([newVersion, ...versions]);
                    setActiveVersion(newVersion.id);
                  }
                } else {
                  // Create local version for non-authenticated users
                  const newVersion = {
                    id: Date.now(),
                    prompt,
                    code: finalCode,
                    timestamp: new Date().toLocaleTimeString(),
                    conversationHistory: [...conversationHistory, newMessage]
                  };
                  
                  setVersions([newVersion, ...versions]);
                  setActiveVersion(newVersion.id);
                }
                
                setTimeout(() => {
                  setIsBuilding(false);
                  setStreamedCode('');
                  setBuildProgress(0);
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
      toast.error(error.message || 'Failed to generate website', {
        className: 'custom-toast'
      });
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

  const handleTemplateSelect = (template) => {
    setShowTemplates(false);
    // Auto-generate the template after a brief delay
    setTimeout(() => {
      handleGenerate(template.prompt);
    }, 500);
  };
  
  const tabContent = {
    preview: <PreviewPanel code={currentCode} deviceView={deviceView} setDeviceView={setDeviceView} isDarkMode={isDarkMode} />,
    code: <CodePanel code={currentCode} isDarkMode={isDarkMode} />,
    history: <VersionHistory versions={versions} activeVersion={activeVersion} onVersionSelect={handleVersionSelect} isDarkMode={isDarkMode} />
  };
  
  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className={`h-screen flex items-center justify-center ${
        isDarkMode ? 'bg-[#0d0d0d] text-white' : 'bg-white text-gray-900'
      }`}>
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 border-2 border-[#6c63ff] border-t-transparent rounded-full mx-auto mb-4"
          />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Show project dashboard if user is signed in
  if (isAuthenticated && showDashboard) {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <Toaster position="top-right" />
        <NewTopBar 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode}
          currentVersion={null}
          currentCode={null}
          user={user}
          currentProject={currentProject}
          onBackToDashboard={handleBackToDashboard}
        />
        <div className="flex-1 overflow-y-auto">
          <NewProjectDashboard
            user={user}
            isDarkMode={isDarkMode}
            onNewProject={handleNewProject}
            onOpenProject={handleOpenProject}
          />
        </div>
      </div>
    );
  }

  // Show template library initially
  if (showTemplates) {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <Toaster position="top-right" />
        <NewTopBar 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode}
          currentVersion={null}
          currentCode={null}
          user={user}
          currentProject={currentProject}
          onBackToDashboard={handleBackToDashboard}
        />
        <div className="flex-1 overflow-y-auto">
          <TemplateLibrary 
            onTemplateSelect={handleTemplateSelect}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col transition-colors ${
      isDarkMode 
        ? 'bg-[#0d0d0d] text-white' 
        : 'bg-white text-gray-900'
    }`}>
      <Toaster position="top-right" />
      
      <NewTopBar 
        isDarkMode={isDarkMode} 
        toggleDarkMode={toggleDarkMode}
        currentVersion={activeVersion}
        currentCode={currentCode}
        user={user}
        currentProject={currentProject}
        onBackToDashboard={handleBackToDashboard}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <VersionHistorySidebar 
          versions={versions}
          activeVersion={activeVersion}
          onVersionSelect={handleVersionSelect}
          isDarkMode={isDarkMode}
        />
        
        <div className="flex-1 flex flex-col">
          <div className={`flex border-b ${
            isDarkMode ? 'border-white/10' : 'border-gray-200'
          }`}>
            {['preview', 'code', 'history'].map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ y: -2 }}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 capitalize font-medium transition-colors relative ${
                  activeTab === tab
                    ? isDarkMode ? 'text-white' : 'text-gray-900'
                    : isDarkMode ? 'text-white/50 hover:text-white/80' : 'text-gray-500 hover:text-gray-700'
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
            
            <BuildingAnimation
              isBuilding={isBuilding}
              streamedCode={streamedCode}
              progress={buildProgress}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>
      </div>
      
      <PromptInput onSubmit={handleGenerate} isLoading={isBuilding} isDarkMode={isDarkMode} />
    </div>
  );
}

function NewApp() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default NewApp;