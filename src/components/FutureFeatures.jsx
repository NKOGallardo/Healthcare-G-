import React from 'react';

const COMING_SOON_FEATURES = [
  { icon: '🏥', title: 'Nearby Hospitals', desc: 'Find medical centers and emergency clinics in your immediate vicinity.' },
  { icon: '👨‍⚕️', title: 'Nearby Doctors', desc: 'Search for and filter specialists based on reviews and availability.' },
  { icon: '⏰', title: 'Medicine Reminders', desc: 'Schedule notification reminders for daily doses and prescriptions.' },
  { icon: '📅', title: 'Appointment Booking', desc: 'Directly schedule appointments with local clinics and doctors.' },
  { icon: '📞', title: 'Emergency Contacts', desc: 'Quickly access national and local hotlines and dispatch emergency services.' },
  { icon: '📁', title: 'Health Record Storage', desc: 'Securely upload and manage digital medical documents and files.' },
  { icon: '⌚', title: 'Wearable Syncing', desc: 'Integrate real-time metrics from Apple Health, Fitbit, or Garmin devices.' },
  { icon: '🌐', title: 'Multi-Language Support', desc: 'Interact with HealthAI in Spanish, French, Chinese, and other languages.' },
  { icon: '🗣️', title: 'Voice Conversations', desc: 'Talk to the AI in real time instead of typing, using voice-to-voice models.' },
  { icon: '📸', title: 'Image Symptom Analysis', desc: 'Upload images of rashes or physical symptoms for visual educational guidance.' }
];

export default function FutureFeatures() {
  return (
    <section className="features-section" aria-labelledby="features-title">
      <h2 id="features-title" className="section-title">🚀 Future Integrations (Coming Soon)</h2>
      
      <div className="features-grid">
        {COMING_SOON_FEATURES.map((feature, idx) => (
          <div key={idx} className="glass-card feature-card">
            <span className="badge-coming-soon" role="status">Coming Soon</span>
            <span className="feature-icon" aria-hidden="true">{feature.icon}</span>
            <h3>{feature.title}</h3>
            <p>{feature.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
