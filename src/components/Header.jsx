import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Terminal, Layers } from 'lucide-react';

export default function Header({ 
  backendConnected, 
  onToggleInspector, 
  showInspector,
  onToggleTokens,
  showTokens
}) {
  return (
    <motion.header 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="studio-header"
    >
      <div className="header-inner">
        <div className="header-brand">
          <div className="brand-mark">
            <Compass size={16} strokeWidth={2.5} />
          </div>
          <span className="logotype-main">TRIPPER</span>
        </div>

        <div className="header-controls">
          <div className={`telemetry-pill ${backendConnected ? 'pill-connected' : 'pill-simulated'}`}>
            <span className="radar-beacon"></span>
            <span className="telemetry-label">
              {backendConnected ? 'LIVE BACKEND' : 'SIMULATION'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTokens}
            className={`btn-token-trigger ${showTokens ? 'is-active' : ''}`}
            aria-label="Tokens"
          >
            <Layers size={13} />
            <span>Tokens</span>
          </button>

          <button
            type="button"
            onClick={onToggleInspector}
            className={`btn-inspector-trigger ${showInspector ? 'is-active' : ''}`}
            aria-label="Console"
          >
            <Terminal size={13} />
            <span>API</span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
