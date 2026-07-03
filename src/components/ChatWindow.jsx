import React, { useState, useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';

export default function ChatWindow({
  messages,
  isLoading,
  onSendMessage,
  onClearChat,
  onSaveChat,
  onDownloadChat
}) {
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Check Speech Recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => {
          setIsRecording(true);
        };

        rec.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setInputValue((prev) => (prev ? prev + ' ' + transcript : transcript));
        };

        rec.onerror = (err) => {
          console.error("Speech Recognition Error:", err);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    
    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleSpeech = () => {
    if (!speechSupported) {
      alert("Speech recognition is not supported in this browser. Try Google Chrome or Microsoft Edge.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
  };

  // Word & Character count for user current input
  const inputCharCount = inputValue.length;
  const inputWordCount = inputValue.trim() ? inputValue.trim().split(/\s+/).length : 0;

  return (
    <div className="glass-card chat-container" id="chat-window">
      {/* Chat Window Header */}
      <div className="chat-header">
        <div className="chat-header-title">
          <span className="status-indicator" role="presentation"></span>
          <h2 style={{ fontSize: '1.15rem' }}>Conversation</h2>
        </div>
        
        <div className="chat-actions">
          <button 
            className="icon-btn" 
            onClick={onSaveChat} 
            title="Save conversation locally"
            aria-label="Save conversation locally"
            disabled={messages.length === 0}
          >
            💾
          </button>
          <button 
            className="icon-btn" 
            onClick={onDownloadChat} 
            title="Download chat logs"
            aria-label="Download chat logs"
            disabled={messages.length === 0}
          >
            📥
          </button>
          <button 
            className="icon-btn" 
            onClick={onClearChat} 
            title="Clear active conversation"
            aria-label="Clear active conversation"
            disabled={messages.length === 0}
          >
            🧹
          </button>
        </div>
      </div>

      {/* Messages listing window */}
      <div className="messages-window" aria-label="Conversation Messages">
        {messages.length === 0 ? (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', padding: 'var(--spacing-lg)' }}>
            <span style={{ fontSize: '2.5rem' }} role="img" aria-label="Medical Icon">🩺</span>
            <h3 style={{ marginTop: 'var(--spacing-sm)' }}>How can I help you today?</h3>
            <p style={{ fontSize: '0.9rem', maxWidth: '350px', margin: 'var(--spacing-xs) auto' }}>
              Ask a question about heart health, diet, stress, sleep hygiene, or wellness to receive educational summaries.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage 
              key={msg.id} 
              message={msg} 
              onCopy={handleCopyText} 
            />
          ))
        )}

        {/* Loading Spinner / Skeleton Bubble */}
        {isLoading && (
          <div className="message-bubble ai" aria-live="polite">
            <div className="message-meta">
              <span>HealthAI Assistant is analyzing...</span>
            </div>
            <div className="message-content">
              {/* Animated dot indicator */}
              <div className="typing-indicator" aria-label="AI is compiling data">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
              
              {/* Skeleton lines */}
              <div style={{ marginTop: 'var(--spacing-sm)' }}>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-text"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Inputs Section */}
      <div className="chat-input-area">
        <form onSubmit={handleSend} aria-label="Chat Input Form">
          <div className="chat-input-wrapper">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="How can I improve my heart health? (Press Enter to Send)"
              aria-label="Ask HealthAI a question"
              rows="1"
              disabled={isLoading}
            />

            <div className="chat-input-controls">
              {/* Mic Input */}
              <button
                type="button"
                className={`icon-btn ${isRecording ? 'active' : ''}`}
                onClick={toggleSpeech}
                title={speechSupported ? (isRecording ? "Stop voice listening" : "Record voice input") : "Voice input not supported on this browser"}
                aria-label={isRecording ? "Stop voice listening" : "Record voice input"}
                style={{
                  color: isRecording ? '#ef4444' : 'var(--text-secondary)',
                  backgroundColor: isRecording ? 'rgba(239, 68, 68, 0.15)' : 'transparent'
                }}
              >
                {isRecording ? '🎙️🔴' : '🎙️'}
              </button>

              {/* Submit */}
              <button
                type="submit"
                className="btn-send"
                disabled={!inputValue.trim() || isLoading}
                aria-label="Send message to HealthAI"
              >
                ➡️
              </button>
            </div>
          </div>
        </form>

        {/* Live Input Sizing Metrics */}
        {inputValue.trim().length > 0 && (
          <div className="message-stats" style={{ justifyContent: 'flex-start', margin: '4px 0 0 4px' }}>
            <span>Input: {inputWordCount} words</span>
            <span>|</span>
            <span>{inputCharCount} characters</span>
          </div>
        )}
      </div>
    </div>
  );
}
