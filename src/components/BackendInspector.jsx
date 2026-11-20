import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Copy, Check, X, Code, ArrowRight } from 'lucide-react';
import { motionVariants } from '../design-tokens';

export default function BackendInspector({ 
  lastRequest, 
  lastResponse, 
  backendUrl, 
  onClose 
}) {
  const [copiedReq, setCopiedReq] = useState(false);
  const [copiedRes, setCopiedRes] = useState(false);
  const [activeTab, setActiveTab] = useState('payload');

  const copyToClipboard = (text, setCopied) => {
    navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const curlExample = `curl -X POST ${backendUrl.startsWith('http') ? backendUrl : 'http://127.0.0.1:8000' + backendUrl} \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(lastRequest || {
    start: "Houston, TX",
    end: "San Francisco, CA",
    wantToSee: "Cool geological formations",
    car: "Minivan",
    people: 5,
    allergies: "None"
  }, null, 2)}'`;

  return (
    <motion.div 
      className="architectural-card inspector-console-card"
      variants={motionVariants.fadeUp}
      initial="hidden"
      animate="visible"
    >
      <span className="crosshair-marker top-left">+</span>
      <span className="crosshair-marker top-right">+</span>
      <span className="crosshair-marker bottom-left">+</span>
      <span className="crosshair-marker bottom-right">+</span>

      <div className="inspector-top-bar">
        <div className="inspector-brand-flex">
          <Terminal size={16} className="text-emerald" />
          <span className="inspector-heading">SYS: BACKEND TOOL TELEMETRY INSPECTOR</span>
          <span className="badge-tag">REST POST / JSON</span>
        </div>

        <div className="inspector-nav-flex">
          <div className="segmented-tab-control">
            <button
              type="button"
              className={`segmented-tab ${activeTab === 'payload' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('payload')}
            >
              PAYLOAD & MAP URL RESPONSE
            </button>
            <button
              type="button"
              className={`segmented-tab ${activeTab === 'curl' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('curl')}
            >
              CURL / CLI HARNESS
            </button>
          </div>

          <button
            type="button"
            className="btn-console-close"
            onClick={onClose}
            aria-label="Close API inspector"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="inspector-interior">
        {activeTab === 'payload' ? (
          <div className="panes-dual-grid">
            {/* Request Pane */}
            <div className="terminal-pane">
              <div className="pane-title-row">
                <span className="pane-title">
                  <ArrowRight size={13} className="text-sky" />
                  REQUEST DISPATCHED ➔ BACKEND TOOL
                </span>
                <button
                  type="button"
                  className="btn-copy-mini"
                  onClick={() => copyToClipboard(lastRequest, setCopiedReq)}
                >
                  {copiedReq ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}
                  <span>{copiedReq ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>
              <pre className="terminal-code">
                <code>{JSON.stringify(lastRequest, null, 2) || '// Submit trip form to dispatch request JSON'}</code>
              </pre>
            </div>

            {/* Response Pane */}
            <div className="terminal-pane">
              <div className="pane-title-row">
                <span className="pane-title">
                  <Code size={13} className="text-emerald" />
                  RESPONSE PAYLOAD [WITH GOOGLE MAPS LINK]
                </span>
                <button
                  type="button"
                  className="btn-copy-mini"
                  onClick={() => copyToClipboard(lastResponse, setCopiedRes)}
                >
                  {copiedRes ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}
                  <span>{copiedRes ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>
              <pre className="terminal-code">
                <code>{JSON.stringify(lastResponse, null, 2) || '// Awaiting response from backend tool'}</code>
              </pre>
            </div>
          </div>
        ) : (
          <div className="terminal-pane full-width">
            <div className="pane-title-row">
              <span className="pane-title">TERMINAL CURL INVOCATION:</span>
            </div>
            <pre className="terminal-code">
              <code>{curlExample}</code>
            </pre>
            <div className="pane-footer-tip">
              Start reference Python backend tool: <code>python backend/server.py 5000</code>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
