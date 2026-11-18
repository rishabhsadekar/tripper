import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Layers, Palette, Type, Maximize, Move } from 'lucide-react';
import { tokens } from '../design-tokens';

export default function DesignTokensModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('colors');
  const [copiedValue, setCopiedValue] = useState(null);

  if (!isOpen) return null;

  const copyToken = (val) => {
    navigator.clipboard.writeText(val);
    setCopiedValue(val);
    setTimeout(() => setCopiedValue(null), 1800);
  };

  return (
    <AnimatePresence>
      <div className="token-modal-backdrop" onClick={onClose}>
        <motion.div 
          className="token-modal-card"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="token-modal-header">
            <div className="token-modal-title">
              <Layers size={18} className="text-sky" />
              <span>DESIGN TOKENS SPECIFICATION ARCHITECTURE</span>
            </div>
            <button 
              type="button" 
              className="btn-modal-close"
              onClick={onClose}
              aria-label="Close tokens modal"
            >
              <X size={16} />
            </button>
          </div>

          {/* Sub Navigation */}
          <div className="token-tabs-bar">
            {[
              { id: 'colors', label: 'Colors & Surfaces', icon: Palette },
              { id: 'typography', label: 'Typography Scale', icon: Type },
              { id: 'spacing', label: 'Spacing & Radii', icon: Maximize },
              { id: 'buttons', label: 'Button States', icon: Move }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`token-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content Body */}
          <div className="token-modal-content">
            {activeTab === 'colors' && (
              <div className="token-section">
                <p className="token-section-desc">
                  Strict atmospheric black void palette, hairline borders, and chromatic weather accents.
                </p>
                <div className="token-swatches-grid">
                  {[
                    { name: 'bg.void', hex: tokens.colors.bg.void, label: 'Atmospheric Canvas Void' },
                    { name: 'bg.surface', hex: tokens.colors.bg.surface, label: 'Card & Modal Surface' },
                    { name: 'bg.surfaceSubtle', hex: tokens.colors.bg.surfaceSubtle, label: 'Elevated Console Tile' },
                    { name: 'accent.sky', hex: tokens.colors.accent.sky, label: 'Spatial Waypoint Chroma' },
                    { name: 'accent.amber', hex: tokens.colors.accent.amber, label: 'Sunlight / Golden Hour' },
                    { name: 'accent.emerald', hex: tokens.colors.accent.emerald, label: 'Severe Weather Clearance' },
                    { name: 'text.primary', hex: tokens.colors.text.primary, label: 'High-Contrast White' },
                    { name: 'text.secondary', hex: tokens.colors.text.secondary, label: 'Technical Slate Gray' }
                  ].map(c => (
                    <div 
                      key={c.name} 
                      className="swatch-card"
                      onClick={() => copyToken(c.hex)}
                    >
                      <div className="swatch-color" style={{ backgroundColor: c.hex }}></div>
                      <div className="swatch-meta">
                        <span className="swatch-name">{c.name}</span>
                        <code className="swatch-code">{c.hex}</code>
                        <span className="swatch-label">{c.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'typography' && (
              <div className="token-section">
                <p className="token-section-desc">
                  Space Grotesk display headings paired with Plus Jakarta Sans body and JetBrains Mono telemetry.
                </p>
                <div className="type-spec-list">
                  <div className="type-row">
                    <span className="type-token-name">hero (clamp 2.75rem - 4.5rem)</span>
                    <span className="type-sample hero">SPATIAL VOYAGES</span>
                  </div>
                  <div className="type-row">
                    <span className="type-token-name">titleLg (clamp 1.75rem - 2.5rem)</span>
                    <span className="type-sample title-lg">Meteorological Intelligence</span>
                  </div>
                  <div className="type-row">
                    <span className="type-token-name">titleMd (1.5rem / -0.025em)</span>
                    <span className="type-sample title-md">Parametric Route Input</span>
                  </div>
                  <div className="type-row">
                    <span className="type-token-name">monoBadge (0.7rem / 0.12em)</span>
                    <span className="type-sample mono">[ 001 // ATMOSPHERIC ARCHITECTURE ]</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'spacing' && (
              <div className="token-section">
                <p className="token-section-desc">
                  Strict 4px/8px modular rhythm tokens for margins, padding, and layout bounds.
                </p>
                <div className="spacing-visualizer-grid">
                  {[
                    { token: 'space.1', val: '4px' },
                    { token: 'space.2', val: '8px' },
                    { token: 'space.3', val: '12px' },
                    { token: 'space.4', val: '16px' },
                    { token: 'space.6', val: '24px' },
                    { token: 'space.8', val: '32px' },
                    { token: 'space.12', val: '48px' },
                    { token: 'space.16', val: '64px' }
                  ].map(s => (
                    <div key={s.token} className="spacing-cell">
                      <span className="spacing-name">{s.token}</span>
                      <div className="spacing-bar" style={{ width: s.val, height: '14px' }}></div>
                      <span className="spacing-val">{s.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'buttons' && (
              <div className="token-section">
                <p className="token-section-desc">
                  Tactile interaction tokens: Stark inverse hover, hairline glass borders, active press scale (0.98).
                </p>
                <div className="button-states-showcase">
                  <div className="state-example">
                    <span className="state-label">Primary Master Submit:</span>
                    <button type="button" className="btn-master-submit preview-btn">
                      GENERATE ROAD TRIP & MAP
                    </button>
                  </div>
                  <div className="state-example">
                    <span className="state-label">Secondary HUD Action:</span>
                    <button type="button" className="hud-action-btn hud-btn-primary preview-btn">
                      OPEN MAPS ↗
                    </button>
                  </div>
                  <div className="state-example">
                    <span className="state-label">Curated Chip State:</span>
                    <button type="button" className="curated-card is-selected preview-chip">
                      Pacific Coast Highway • 5D
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="token-modal-footer">
            <span className="token-footnote">
              All tokens defined in <code>src/design-tokens.js</code> and exported into <code>src/tokens.css</code>.
            </span>
            {copiedValue && <span className="copy-feedback">Copied: {copiedValue}</span>}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
