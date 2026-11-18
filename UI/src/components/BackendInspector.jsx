import React, { useState } from 'react';
import { Terminal, Copy, Check, X, Code, ArrowRight } from 'lucide-react';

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

  const curlExample = `curl -X POST ${backendUrl.startsWith('http') ? backendUrl : 'http://127.0.0.1:5000' + backendUrl} \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(lastRequest || {
    startLocation: "San Francisco, CA",
    endLocation: "Seattle, WA",
    days: 5,
    weatherPreferences: { avoidSevereWeather: true, scenicRoads: true }
  }, null, 2)}'`;

  return (
    <div className="card inspector-card">
      <div className="inspector-header">
        <div className="inspector-title">
          <Terminal size={18} className="text-emerald" />
          <span>Backend Tool Integration & Payload Inspector</span>
        </div>
        <div className="inspector-tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'payload' ? 'active' : ''}`}
            onClick={() => setActiveTab('payload')}
          >
            JSON Payload & Response
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'curl' ? 'active' : ''}`}
            onClick={() => setActiveTab('curl')}
          >
            cURL / Python Sample
          </button>
          <button
            type="button"
            className="btn-close-inspector"
            onClick={onClose}
            aria-label="Close inspector"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="inspector-body">
        {activeTab === 'payload' ? (
          <div className="inspector-grid">
            {/* Request Column */}
            <div className="code-pane">
              <div className="pane-header">
                <span className="pane-label">
                  <ArrowRight size={14} className="text-blue" /> Request Payload (Sent to Backend)
                </span>
                <button
                  type="button"
                  className="btn-copy-code"
                  onClick={() => copyToClipboard(lastRequest, setCopiedReq)}
                >
                  {copiedReq ? <Check size={13} className="text-emerald" /> : <Copy size={13} />}
                  <span>{copiedReq ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="code-block">
                <code>{JSON.stringify(lastRequest, null, 2) || '// Submit the form to view request JSON'}</code>
              </pre>
            </div>

            {/* Response Column */}
            <div className="code-pane">
              <div className="pane-header">
                <span className="pane-label">
                  <Code size={14} className="text-emerald" /> Output Received (With Google Maps Link)
                </span>
                <button
                  type="button"
                  className="btn-copy-code"
                  onClick={() => copyToClipboard(lastResponse, setCopiedRes)}
                >
                  {copiedRes ? <Check size={13} className="text-emerald" /> : <Copy size={13} />}
                  <span>{copiedRes ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="code-block">
                <code>{JSON.stringify(lastResponse, null, 2) || '// Submit the form to view response JSON'}</code>
              </pre>
            </div>
          </div>
        ) : (
          <div className="code-pane full-width">
            <div className="pane-header">
              <span className="pane-label">Terminal cURL Command:</span>
            </div>
            <pre className="code-block">
              <code>{curlExample}</code>
            </pre>
            <p className="code-hint">
              Run the included Python backend tool with: <code>python backend/server.py</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
