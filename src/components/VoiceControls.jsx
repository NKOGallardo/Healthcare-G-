import React, { useState, useEffect } from 'react';

export default function VoiceControls({ textToRead }) {
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [speed, setSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Load SpeechSynthesis voices
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        // Default to first English voice if available, or first voice overall
        const defaultVoice = availableVoices.find(v => v.lang.startsWith('en')) || availableVoices[0];
        if (defaultVoice) {
          setSelectedVoice(defaultVoice.name);
        }
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Clean up speaking on unmount
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handlePlay = () => {
    if (!textToRead) return;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // If already paused, resume it
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
        setIsPlaying(true);
        return;
      }

      // Otherwise cancel existing and start fresh
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textToRead);
      
      // Configure voice
      const targetVoice = voices.find(v => v.name === selectedVoice);
      if (targetVoice) {
        utterance.voice = targetVoice;
      }

      // Configure rate/speed
      utterance.rate = speed;

      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      utterance.onerror = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
      setIsPaused(false);
    }
  };

  const handlePause = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPaused(false);
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    handleStop();
    // Use short timeout to trigger a fresh speak event
    setTimeout(() => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setIsPaused(false);
        setIsPlaying(false);
        // Trigger handlePlay directly
        const utterance = new SpeechSynthesisUtterance(textToRead);
        const targetVoice = voices.find(v => v.name === selectedVoice);
        if (targetVoice) utterance.voice = targetVoice;
        utterance.rate = speed;
        utterance.onend = () => {
          setIsPlaying(false);
          setIsPaused(false);
        };
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }, 100);
  };

  return (
    <div className="voice-panel">
      {/* Voice Selection */}
      {voices.length > 0 && (
        <div className="voice-select-group">
          <label htmlFor="voice-select">Choose Voice:</label>
          <select
            id="voice-select"
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            aria-label="Select voice for read aloud"
          >
            {voices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Speed Rate Control */}
      <div className="speed-slider">
        <label htmlFor="speed-rate">Speed: {speed}x</label>
        <input
          id="speed-rate"
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          aria-label="Adjust speech speed rate"
        />
      </div>

      {/* Control Buttons */}
      <div className="voice-controls">
        {!isPlaying && !isPaused ? (
          <button
            className="voice-btn btn-primary"
            onClick={handlePlay}
            disabled={!textToRead}
            aria-label="Read summary aloud"
          >
            🔊 Read Summary
          </button>
        ) : (
          <>
            {isPlaying && (
              <button
                className="voice-btn"
                onClick={handlePause}
                aria-label="Pause speech playback"
              >
                ⏸️ Pause
              </button>
            )}
            
            {isPaused && (
              <button
                className="voice-btn"
                onClick={handlePlay}
                aria-label="Resume speech playback"
              >
                ▶️ Resume
              </button>
            )}

            <button
              className="voice-btn"
              onClick={handleStop}
              aria-label="Stop speech playback"
            >
              ⏹️ Stop
            </button>

            <button
              className="voice-btn"
              onClick={handleReplay}
              aria-label="Replay speech summary"
            >
              🔄 Replay
            </button>
          </>
        )}
      </div>
    </div>
  );
}
