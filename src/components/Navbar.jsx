import React from 'react';

export default function Navbar({
  theme,
  toggleTheme,
  contrast,
  toggleContrast,
  textSize,
  toggleTextSize,
  apiKey,
  onOpenApiKeyModal
}) {
  return (
    <nav className="navbar" aria-label="Main Navigation">
      <a href="/" className="navbar-brand" aria-label="HealthAI Home">
        Health<span>AI</span>
      </a>

      <div className="navbar-controls">
        {/* API Key Configure Button */}
        <button
          className={`control-btn ${apiKey ? 'active' : ''}`}
          onClick={onOpenApiKeyModal}
          aria-label={apiKey ? "Gemini API Key configured" : "Configure Gemini API Key"}
          title="Configure Google Gemini API Key"
        >
          🔑 {apiKey ? "API Active" : "Set API Key"}
        </button>

        {/* Text Sizing Toggle */}
        <button
          className={`control-btn ${textSize === 'large' ? 'active' : ''}`}
          onClick={toggleTextSize}
          aria-label={textSize === 'large' ? "Switch to standard text size" : "Switch to large text size"}
          aria-pressed={textSize === 'large'}
          title="Toggle Large Text Mode"
        >
          <span>A<sup>+</sup></span> Text
        </button>

        {/* Contrast Toggle */}
        <button
          className={`control-btn ${contrast === 'high' ? 'active' : ''}`}
          onClick={toggleContrast}
          aria-label={contrast === 'high' ? "Switch to normal contrast" : "Switch to high contrast"}
          aria-pressed={contrast === 'high'}
          title="Toggle High Contrast Mode"
        >
          👁️ Contrast
        </button>

        {/* Theme Toggle (Light/Dark) */}
        <button
          className="control-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? "Switch to light theme" : "Switch to dark theme"}
          title="Toggle Light/Dark Theme"
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
    </nav>
  );
}
