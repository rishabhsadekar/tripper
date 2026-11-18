import React, { useState, useEffect } from 'react';
import { 
  Map, 
  ExternalLink, 
  Copy, 
  Check, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Navigation,
  Compass,
  CloudSun,
  ShieldCheck,
  Info
} from 'lucide-react';

export default function MapEmbed({ 
  tripData, 
  loading 
}) {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);

  // When tripData changes, reset iframe loading
  useEffect(() => {
    setIframeLoading(true);
  }, [tripData?.embedUrl]);

  if (!tripData && !loading) {
    return (
      <div className="card map-empty-state">
        <div className="empty-state-content">
          <div className="empty-icon-wrap">
            <Compass size={48} className="text-blue" />
          </div>
          <h3 className="empty-title">Your Interactive Map Will Appear Here</h3>
          <p className="empty-desc">
            Enter your starting point, destination, and days on the road to generate an AI-optimized route. 
            The Google Maps embed will load seamlessly in this frame with real-time routing.
          </p>
          <div className="empty-hints">
            <div className="hint-pill">
              <CloudSun size={15} /> Weather Radar Analyzed
            </div>
            <div className="hint-pill">
              <ShieldCheck size={15} /> Storm-Avoidance Routing
            </div>
            <div className="hint-pill">
              <Navigation size={15} /> Turn-by-Turn Waypoints
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleCopyLink = () => {
    const link = tripData?.googleMapsUrl || tripData?.embedUrl;
    if (link) {
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReloadMap = () => {
    setIframeLoading(true);
    setIframeKey(k => k + 1);
  };

  return (
    <div className={`card map-card ${isFullscreen ? 'fullscreen-map-card' : ''}`}>
      {/* Map Card Header / Toolbar */}
      <div className="map-toolbar">
        <div className="map-meta-info">
          <div className="map-badge-icon">
            <Map size={18} />
          </div>
          <div>
            <h3 className="map-title">
              {tripData?.tripTitle || `${tripData?.startLocation} to ${tripData?.endLocation}`}
            </h3>
            <div className="map-subtitle-row">
              <span className="route-stat">
                <Navigation size={13} /> {tripData?.metrics?.estimatedMiles || 'Route Generated'}
              </span>
              <span className="dot-sep">•</span>
              <span className="route-stat">
                {tripData?.days} Days
              </span>
              {tripData?.weatherAnalysis?.favorableDrivingScore && (
                <>
                  <span className="dot-sep">•</span>
                  <span className="weather-score-pill">
                    ☀️ {tripData.weatherAnalysis.favorableDrivingScore} Clear Drive
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Map Action Buttons */}
        <div className="map-actions">
          <button
            type="button"
            className="map-action-btn"
            onClick={handleReloadMap}
            title="Reload Embedded Map"
            aria-label="Reload map"
          >
            <RefreshCw size={15} />
          </button>

          <button
            type="button"
            className="map-action-btn"
            onClick={handleCopyLink}
            title="Copy Google Maps Route Link"
            aria-label="Copy Google Maps URL"
          >
            {copied ? <Check size={15} className="text-emerald" /> : <Copy size={15} />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>

          {tripData?.googleMapsUrl && (
            <a
              href={tripData.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="map-action-btn primary-action-btn"
              title="Open full directions directly on Google Maps"
            >
              <span>Open in Google Maps</span>
              <ExternalLink size={15} />
            </a>
          )}

          <button
            type="button"
            className="map-action-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand Map Fullscreen'}
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {/* Embedded Iframe Container */}
      <div className="map-iframe-container">
        {loading && (
          <div className="map-loading-overlay">
            <RefreshCw size={36} className="animate-spin text-blue" />
            <p className="loading-text">Synthesizing Route & Embedding Google Maps...</p>
          </div>
        )}

        {iframeLoading && !loading && (
          <div className="iframe-skeleton">
            <div className="skeleton-spinner"></div>
            <span>Loading Google Maps frame...</span>
          </div>
        )}

        {tripData?.embedUrl && (
          <iframe
            key={iframeKey}
            src={tripData.embedUrl}
            title={`Google Maps route from ${tripData.startLocation} to ${tripData.endLocation}`}
            className="google-map-iframe"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={() => setIframeLoading(false)}
          ></iframe>
        )}
      </div>

      {/* Embedded Footnote & Helper */}
      <div className="map-footer-bar">
        <div className="map-tip">
          <Info size={14} className="text-blue" />
          <span>Interactive embedded view. You can pan, zoom, view terrain, or tap <strong>Open in Google Maps</strong> to start navigation.</span>
        </div>
        {tripData?.googleMapsUrl && (
          <div className="embed-url-display">
            <span className="url-label">Direct Link:</span>
            <code className="url-code">{tripData.googleMapsUrl}</code>
          </div>
        )}
      </div>
    </div>
  );
}
