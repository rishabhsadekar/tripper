import React from 'react';
import { Compass, CloudSun, MapPin, Sparkles, Terminal } from 'lucide-react';

export default function Header({ backendConnected, onToggleInspector, showInspector }) {
  return (
    <header className="site-header">
      <div className="header-container">
        <div className="brand-group">
          <div className="logo-badge">
            <Compass className="logo-icon animate-pulse-slow" size={28} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">Tripper <span className="gradient-text">AI</span></h1>
              <span className="version-pill">v1.0</span>
            </div>
            <p className="brand-tagline">
              Weather-Intelligent Road Trip Planner with Live Google Maps Embedding
            </p>
          </div>
        </div>

        <div className="header-actions">
          <div className={`status-pill ${backendConnected ? 'status-online' : 'status-simulated'}`} title={backendConnected ? 'Connected to live backend tool' : 'Running on built-in AI route engine'}>
            <span className="status-dot"></span>
            <span className="status-label">
              {backendConnected ? 'Backend Connected' : 'Local AI Engine Active'}
            </span>
          </div>

          <button 
            type="button" 
            onClick={onToggleInspector}
            className={`btn-secondary-action ${showInspector ? 'active' : ''}`}
            aria-label="Toggle backend API payload inspector"
          >
            <Terminal size={16} />
            <span>API Inspector</span>
          </button>
        </div>
      </div>
    </header>
  );
}
