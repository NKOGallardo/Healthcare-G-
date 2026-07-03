import React from 'react';

export default function HealthDisclaimer() {
  return (
    <div 
      className="disclaimer-banner" 
      role="alert" 
      aria-live="polite"
    >
      <span className="disclaimer-icon" aria-hidden="true">⚠️</span>
      <div>
        <strong>Medical Disclaimer:</strong> This AI provides educational information only and is 
        not a substitute for professional medical advice, diagnosis, or treatment. 
        If you are experiencing severe symptoms or a medical emergency, contact your 
        local emergency services (e.g., 911 or 112) immediately.
      </div>
    </div>
  );
}
