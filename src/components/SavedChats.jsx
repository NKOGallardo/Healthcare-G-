import React from 'react';

export default function SavedChats({ savedChats, onLoadChat, onDeleteChat }) {
  return (
    <div className="glass-card saved-chats-panel" aria-labelledby="saved-chats-title">
      <h2 id="saved-chats-title">💾 Saved Conversations</h2>
      
      {savedChats.length > 0 ? (
        <div className="saved-chats-list">
          {savedChats.map((chat) => (
            <div key={chat.id} className="saved-chat-item">
              <button 
                className="saved-chat-info" 
                onClick={() => onLoadChat(chat)}
                aria-label={`Load chat: ${chat.title} saved on ${chat.date}`}
                style={{ background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer', width: '100%' }}
              >
                <div className="saved-chat-title">{chat.title}</div>
                <div className="saved-chat-date">{chat.date}</div>
              </button>
              
              <button
                className="icon-btn"
                onClick={() => onDeleteChat(chat.id)}
                aria-label={`Delete chat: ${chat.title}`}
                title="Delete Conversation"
                style={{ fontSize: '0.85rem' }}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          No saved conversations. Click "Save Chat" in the chat window to save your current session locally.
        </p>
      )}
    </div>
  );
}
