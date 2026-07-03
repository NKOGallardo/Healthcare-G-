import React, { useState } from 'react';

export default function ChatMessage({ message, onCopy }) {
  const { sender, text, timestamp, wordCount, charCount, readingTime } = message;
  const isAi = sender === 'ai';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`message-bubble ${isAi ? 'ai' : 'user'}`}>
      <div className="message-meta">
        <span className="message-sender">{isAi ? 'HealthAI Assistant' : 'You'}</span>
        <span className="message-time">{timestamp}</span>
      </div>

      <div className="message-content">
        <p style={{ whiteSpace: 'pre-line' }}>{text}</p>
        
        {isAi && (
          <div className="message-actions">
            <button 
              className="message-action-btn"
              onClick={handleCopy}
              aria-label="Copy AI response to clipboard"
            >
              {copied ? '✅ Copied' : '📋 Copy'}
            </button>
          </div>
        )}
      </div>

      {isAi && (wordCount > 0) && (
        <div className="message-stats" aria-label="Message reading metrics">
          <span>📝 {wordCount} words</span>
          <span>🔤 {charCount} characters</span>
          <span>⏱️ {readingTime} read time</span>
        </div>
      )}
    </div>
  );
}
