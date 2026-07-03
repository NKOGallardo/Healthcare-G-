import React from 'react';
import VoiceControls from './VoiceControls';

export default function SummaryCard({ summaryPoints }) {
  const hasSummary = summaryPoints && summaryPoints.length > 0;
  
  // Format summary as a single text block for speech readout
  const textToRead = hasSummary 
    ? `Quick summary: ${summaryPoints.join('. ')}.`
    : '';

  return (
    <div className="glass-card summary-card" aria-labelledby="summary-card-title">
      <h2 id="summary-card-title">⚡ Quick Summary</h2>
      
      {hasSummary ? (
        <>
          <ul aria-label="Key health points">
            {summaryPoints.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
          
          <VoiceControls textToRead={textToRead} />
        </>
      ) : (
        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
          Ask a health-related question in the chat to generate a quick summary and access voice controls.
        </p>
      )}
    </div>
  );
}
