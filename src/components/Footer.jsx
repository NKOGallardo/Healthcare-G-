import React from 'react';

export default function Footer() {
  return (
    <footer className="footer" aria-label="Page Footer">
      <div>
        <strong>HealthAI Assistant</strong> — Educational Guidance Platform.
      </div>
      <div>
        Built with React, Vite, and native CSS. Conforms to WCAG Web Accessibility standards (speech synthesis, contrast toggling, font sizing).
      </div>
      <div>
        &copy; {new Date().getFullYear()} HealthAI. All rights reserved.
      </div>
    </footer>
  );
}
