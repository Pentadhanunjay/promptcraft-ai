import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import IdeaInput from './components/IdeaInput';
import PromptDisplay from './components/PromptDisplay';
import AuthModal from './components/AuthModal';
import PromptHistory from './components/PromptHistory';
import * as api from './services/api';

function App() {
  const [selectedModel, setSelectedModel] = useState('ChatGPT');
  const [contentType, setContentType] = useState('Text');
  const [idea, setIdea] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  // History State
  const [history, setHistory] = useState([]);

  // Initial status polling
  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  // Fetch history when login state changes
  useEffect(() => {
    if (isLoggedIn) {
      fetchHistory();
    } else {
      setHistory([]); // Clear history on logout
    }
  }, [isLoggedIn]);

  const fetchStatus = async () => {
    try {
      const status = await api.getHealth();
      setHealthStatus(status);
    } catch (error) {
      console.error('Failed to fetch server status');
      setHealthStatus({ database: 'disconnected', llmProviders: [] });
    }
  };

  const fetchHistory = async () => {
    if (!isLoggedIn) return; // Don't fetch if not logged in
    try {
      const prompts = await api.getPrompts();
      setHistory(prompts);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleGenerate = async () => {
    if (!idea.trim()) return;

    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }

    setIsLoading(true);
    setGeneratedPrompt('');

    try {
      const data = await api.generatePrompt({
        model: selectedModel,
        contentType: contentType,
        idea: idea,
      });

      if (data.prompt) {
        setGeneratedPrompt(data.prompt);
        fetchHistory(); // Refresh history
      }
    } catch (error) {
      console.error('Error generating prompt:', error);
      alert(`Error: ${error.message || 'Failed to connect to server'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReuse = (item) => {
    setSelectedModel(item.targetModel || item.model);
    setContentType(item.contentType || item.type);
    setIdea(item.idea);
    setGeneratedPrompt(item.generatedPrompt || item.prompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (typeof id === 'number') {
      setHistory(prev => prev.filter(item => item.id !== id));
      return;
    }

    try {
      await api.deletePrompt(id);
      setHistory(prev => prev.filter(item => item._id !== id));
    } catch (error) {
      console.error('Error deleting prompt:', error);
      alert('Failed to delete prompt');
    }
  };

  const handleClearAll = async () => {
    setHistory([]);
    // Backend doesn't have clear-all yet, so we just clear local state
  };

  const handleLoginSuccess = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setIsLoggedIn(true);
    // fetchHistory will run via useEffect
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsLoggedIn(false);
    // History clearing handle by useEffect
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4">
        <Header
          isLoggedIn={isLoggedIn}
          user={user}
          onLoginClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
          onSignupClick={() => { setAuthMode('signup'); setShowAuthModal(true); }}
          onLogout={handleLogout}
          healthStatus={healthStatus}
        />

        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode={authMode}
          onLogin={handleLoginSuccess}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* History Sidebar - NOW ON LEFT */}
          <aside className="lg:col-span-1">
            <PromptHistory
              history={history}
              onReuse={handleReuse}
              onDelete={handleDelete}
              onClearAll={handleClearAll}
            />
          </aside>

          {/* Main Content - NOW ON RIGHT */}
          <main className="lg:col-span-2 space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 mb-2">
                What do you want to create?
              </h2>
              <p className="text-slate-500">
                Select your model and type, then describe your idea below.
              </p>
            </div>

            <IdeaInput
              value={idea}
              onChange={setIdea}
              selectedModel={selectedModel}
              onModelSelect={setSelectedModel}
              selectedType={contentType}
              onTypeSelect={setContentType}
            />

            <button
              onClick={handleGenerate}
              disabled={!idea.trim() || isLoading}
              className={`w-full py-4 rounded-xl text-lg font-bold shadow-lg transition-all duration-300
                ${!idea.trim() || isLoading
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-primary to-secondary hover:scale-[1.02] hover:shadow-primary/50 text-white'
                }`}
            >
              {isLoading ? 'Crafting Magic...' : 'Generate Perfect Prompt 🚀'}
            </button>

            <PromptDisplay
              prompt={generatedPrompt}
              isLoading={isLoading}
            />
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
