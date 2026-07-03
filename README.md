# HealthAI - AI Healthcare Assistant

HealthAI is a modern, production-quality AI-powered healthcare web application built using **React**, **Vite**, and **pure CSS** (no styling libraries). It provides general health-related guidance, automated summarization, and interactive voice readout controls for accessibility.

👉 **GitHub Repository**: NKOGallardo/Healthcare-G-

---

## ✨ Features

- **AI-Powered Health Guidance**: Integrates the Google Gemini API to deliver informative, educational answers. If no key is set, the app switches to a local mock response system so it remains fully functional in Demo Mode.
- **⚡ Quick Summaries**: Generates 4 concise bullet points (3-5 words each) summarizing the AI's detailed response.
- **🔊 Voice Accessibility**: Full integration with the browser's Web Speech API (`SpeechSynthesis`). Features voice selection, speed adjustments, and play/pause/resume/stop/replay controls.
- **👁️ Accessibility Features (WCAG Conformant)**:
  - **Dark Mode**: Soft medical-themed dark theme.
  - **High Contrast Mode**: Enhances readability for visually impaired users.
  - **Large Text Mode**: Enlarges app typography dynamically.
  - **Keyboard Navigation**: Visually prominent focus rings and ARIA attributes on all interactive elements.
- **💾 Local Conversation History**: Save your sessions to `localStorage`, reload them at any time, or delete them.
- **📥 Download Log**: Export your chat session into a formatted text file.
- **🎙️ Speech-to-Text Input**: Dictate your health questions using the Web Speech Recognition API (supported on Chrome/Edge).

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Native CSS (CSS Variables, Flexbox, Grid, Glassmorphism, responsive design)
- **APIs**:
  - Google Gemini API (`gemini-1.5-flash`)
  - Web Speech API (SpeechSynthesis & SpeechRecognition)
  - HTML5 LocalStorage

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/NKOGallardo/Healthcare-G-.git
   cd Healthcare-G-
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Production Build

To build the static assets for production:
```bash
npm run build
```

---

## ⚠️ Medical Disclaimer

This AI provides educational information only and is not a substitute for professional medical advice, diagnosis, or treatment. If you are experiencing severe symptoms or a medical emergency, contact your local emergency services (e.g., 911 or 112) immediately.
