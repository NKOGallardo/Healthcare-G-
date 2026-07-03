import React, { useState, useEffect } from 'react';
import './styles/App.css';

// Component Imports
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HealthDisclaimer from './components/HealthDisclaimer';
import ChatWindow from './components/ChatWindow';
import SummaryCard from './components/SummaryCard';
import SavedChats from './components/SavedChats';
import FutureFeatures from './components/FutureFeatures';
import Footer from './components/Footer';

// Services
import { askHealthQuestion } from './services/gemini';

export default function App() {
  // Theme & Accessibility States (loaded from localStorage or browser settings)
  const [theme, setTheme] = useState(() => localStorage.getItem('healthai-theme') || 'light');
  const [contrast, setContrast] = useState(() => localStorage.getItem('healthai-contrast') || 'normal');
  const [textSize, setTextSize] = useState(() => localStorage.getItem('healthai-text-size') || 'normal');
  
  // API Key Configuration
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('healthai-gemini-key') || '');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState('');

  // Conversational States
  const [messages, setMessages] = useState([]);
  const [activeSummary, setActiveSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Saved Conversations List
  const [savedChats, setSavedChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('healthai-saved-chats')) || [];
    } catch {
      return [];
    }
  });

  // Apply Theme & Accessibility attributes to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('healthai-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-contrast', contrast);
    localStorage.setItem('healthai-contrast', contrast);
  }, [contrast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
    localStorage.setItem('healthai-text-size', textSize);
  }, [textSize]);

  // Save changes to localStorage whenever savedChats changes
  useEffect(() => {
    localStorage.setItem('healthai-saved-chats', JSON.stringify(savedChats));
  }, [savedChats]);

  // Actions: Toggles
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const toggleContrast = () => setContrast(prev => prev === 'normal' ? 'high' : 'normal');
  const toggleTextSize = () => setTextSize(prev => prev === 'normal' ? 'large' : 'normal');

  // Open / Save API Key
  const handleOpenApiKeyModal = () => {
    setTempApiKey(apiKey);
    setIsApiKeyModalOpen(true);
  };

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    setApiKey(tempApiKey);
    localStorage.setItem('healthai-gemini-key', tempApiKey);
    setIsApiKeyModalOpen(false);
  };

  const handleRemoveApiKey = () => {
    setApiKey('');
    localStorage.removeItem('healthai-gemini-key');
    setIsApiKeyModalOpen(false);
  };

  // Scroll to chat box smooth
  const scrollToChat = () => {
    const chatEl = document.getElementById('chat-window');
    if (chatEl) {
      chatEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Chat Actions
  const handleSendMessage = async (text) => {
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add user message
    const userMsg = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text,
      timestamp: timeString
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    // Call Gemini API
    const response = await askHealthQuestion(text, apiKey);

    // Calculate word/char metrics for the AI response
    const words = response.detailed.split(/\s+/).filter(w => w.length > 0).length;
    const chars = response.detailed.length;
    
    // Reading speed approx 200 WPM, if very short use seconds
    let readTimeText = '';
    if (words < 30) {
      readTimeText = `~${Math.max(2, Math.round(words / 3.3))} sec`;
    } else {
      readTimeText = `~${Math.max(1, Math.round(words / 200))} min`;
    }

    const aiMsg = {
      id: `msg-${Date.now()}-ai`,
      sender: 'ai',
      text: response.detailed,
      timestamp: timeString,
      summary: response.summary,
      wordCount: words,
      charCount: chars,
      readingTime: readTimeText
    };

    setMessages(prev => [...prev, aiMsg]);
    setActiveSummary(response.summary);
    setIsLoading(false);
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear the current chat history?")) {
      setMessages([]);
      setActiveSummary(null);
    }
  };

  const handleSaveChat = () => {
    if (messages.length === 0) return;

    // Get the first user query as the title
    const firstUserMsg = messages.find(m => m.sender === 'user');
    const title = firstUserMsg 
      ? (firstUserMsg.text.length > 30 ? firstUserMsg.text.substring(0, 30) + '...' : firstUserMsg.text)
      : 'Saved Consultation';

    const newSavedChat = {
      id: `chat-${Date.now()}`,
      title,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages,
      summary: activeSummary
    };

    setSavedChats(prev => [newSavedChat, ...prev]);
    alert("Conversation saved successfully! You can access it via the Saved Conversations panel.");
  };

  const handleLoadChat = (chat) => {
    if (messages.length > 0 && !window.confirm("Loading this chat will overwrite your current active conversation. Proceed?")) {
      return;
    }
    setMessages(chat.messages);
    setActiveSummary(chat.summary);
    scrollToChat();
  };

  const handleDeleteChat = (id) => {
    if (window.confirm("Are you sure you want to delete this saved conversation?")) {
      setSavedChats(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleDownloadChat = () => {
    if (messages.length === 0) return;

    let fileContent = `HEALTHAI CONSULTATION RECORD\n`;
    fileContent += `Date: ${new Date().toLocaleString()}\n`;
    fileContent += `========================================\n\n`;

    messages.forEach((msg) => {
      const senderName = msg.sender === 'user' ? 'YOU' : 'HEALTHAI ASSISTANT';
      fileContent += `[${msg.timestamp}] ${senderName}:\n`;
      fileContent += `${msg.text}\n`;
      
      if (msg.sender === 'ai' && msg.summary) {
        fileContent += `\n⚡ QUICK SUMMARY:\n`;
        msg.summary.forEach(point => {
          fileContent += `- ${point}\n`;
        });
      }
      fileContent += `----------------------------------------\n\n`;
    });

    fileContent += `========================================\n`;
    fileContent += `DISCLAIMER: This record contains general educational information and is not a substitute for professional medical advice. If you are experiencing a medical emergency, contact your local emergency services immediately.\n`;

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HealthAI_Consultation_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-container">
      {/* Background Animated Blobs */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="blob blob-teal"></div>
        <div className="blob blob-blue"></div>
      </div>

      {/* Main Header / Navigation */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        contrast={contrast}
        toggleContrast={toggleContrast}
        textSize={textSize}
        toggleTextSize={toggleTextSize}
        apiKey={apiKey}
        onOpenApiKeyModal={handleOpenApiKeyModal}
      />

      <main style={{ position: 'relative', zIndex: 1 }}>
        {/* Medical Urgent Disclaimer Banner */}
        <HealthDisclaimer />

        {/* Introduction Hero Section */}
        <Hero onCtaClick={scrollToChat} />

        {/* Main Interface Layout */}
        <div className="interface-grid">
          {/* Column 1: Chat Assistant */}
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
            onClearChat={handleClearChat}
            onSaveChat={handleSaveChat}
            onDownloadChat={handleDownloadChat}
          />

          {/* Column 2: Quick Summaries & Voice, and History */}
          <div className="summary-container">
            <SummaryCard summaryPoints={activeSummary} />
            <SavedChats
              savedChats={savedChats}
              onLoadChat={handleLoadChat}
              onDeleteChat={handleDeleteChat}
            />
          </div>
        </div>

        {/* Future Features Segment */}
        <FutureFeatures />
      </main>

      {/* Footer Branding */}
      <Footer />

      {/* API Key Configure Modal */}
      {isApiKeyModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="glass-card modal-content">
            <button 
              className="modal-close" 
              onClick={() => setIsApiKeyModalOpen(false)}
              aria-label="Close API Configuration Dialog"
            >
              &times;
            </button>
            <h2 id="modal-title">🔑 Configure Google Gemini API</h2>
            
            <form onSubmit={handleSaveApiKey}>
              <div className="form-group">
                <label htmlFor="api-key-input">Gemini API Key:</label>
                <input
                  id="api-key-input"
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  placeholder="Enter your Gemini API key here..."
                  aria-describedby="api-key-help"
                />
                <small id="api-key-help" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Your key is stored locally in your browser cache and sent directly to Google APIs.
                  If empty, the app runs in <strong>Demo Mode</strong> with local answers.
                </small>
              </div>

              <div className="modal-buttons">
                {apiKey && (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={handleRemoveApiKey}
                    style={{ borderColor: '#ef4444', color: '#ef4444' }}
                  >
                    Remove Key
                  </button>
                )}
                <button type="button" className="btn-secondary" onClick={() => setIsApiKeyModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  Save Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
