import React from 'react';

export default function Hero({ onCtaClick }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-badge" role="status">
        ✦ Safe & Accessible Health Guidance
      </div>
      <h1 id="hero-title">AI Healthcare Assistant</h1>
      <p>
        Ask health-related questions and receive AI-powered educational guidance, 
        simple summaries, and voice playback. Supported by speech synthesizers and contrast settings.
      </p>
      <button 
        className="btn-primary" 
        onClick={onCtaClick}
        aria-label="Scroll to the healthcare chat assistant"
      >
        💬 Ask AI
      </button>
    </section>
  );
}
