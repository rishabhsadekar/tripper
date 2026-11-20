import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ExternalLink, 
  Copy, 
  Check, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Compass
} from 'lucide-react';
import { motionVariants } from '../design-tokens';

export default function MapEmbed({ 
  tripData, 
  loading 
}) {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    setIframeLoading(true);
  }, [tripData?.embedUrl, tripData?.link]);

  const mapLink = tripData?.link || '';

  const handleCopyLink = () => {
    const link = mapLink || tripData?.embedUrl;
    if (link) {
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  if (!tripData && !loading) {
    return (
      <div className="architectural-card map-empty-card">
        <span className="crosshair-marker top-left">+</span>
        <span className="crosshair-marker top-right">+</span>
        <span className="crosshair-marker bottom-left">+</span>
        <span className="crosshair-marker bottom-right">+</span>
        <div className="empty-viewport-content">
          <Compass size={28} className="text-tertiary" />
          <span className="empty-heading">GENERATE TO VIEW ROUTE</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      className={`architectural-card spatial-viewport-card ${isFullscreen ? 'is-fullscreen' : ''}`}
      variants={motionVariants.fadeUp}
      initial="hidden"
      animate="visible"
    >
      <span className="crosshair-marker top-left">+</span>
      <span className="crosshair-marker top-right">+</span>
      <span className="crosshair-marker bottom-left">+</span>
      <span className="crosshair-marker bottom-right">+</span>

      {/* Sleek Minimal HUD Bar */}
      <div className="spatial-hud-toolbar">
        <div className="hud-title-cluster">
          <h3 className="hud-title">
            {tripData?.start && tripData?.end
              ? `${tripData.start} → ${tripData.end}`
              : 'Planning route'}
          </h3>
          {(tripData?.distance != null || tripData?.time != null) && (
            <div className="hud-stats">
              {tripData?.distance != null && (
                <span className="stat-token">{tripData.distance} mi</span>
              )}
              {tripData?.time != null && (
                <span className="stat-token">{tripData.time} hrs</span>
              )}
            </div>
          )}
        </div>

        <div className="hud-action-cluster">
          <button
            type="button"
            className="hud-action-btn"
            onClick={() => {
              setIframeLoading(true);
              setIframeKey(k => k + 1);
            }}
            title="Reload"
          >
            <RefreshCw size={13} />
          </button>

          <button
            type="button"
            className="hud-action-btn"
            onClick={handleCopyLink}
            title="Copy URL"
          >
            {copied ? <Check size={13} className="text-emerald" /> : <Copy size={13} />}
          </button>

          {mapLink && (
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-action-btn hud-btn-primary"
            >
              <span>OPEN MAPS</span>
              <ExternalLink size={12} />
            </a>
          )}

          <button
            type="button"
            className="hud-action-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* Embedded Google Map */}
      <div className="iframe-stage">
        {loading && (
          <div className="stage-overlay-loading">
            <RefreshCw size={24} className="animate-spin text-sky" />
            <span className="skeleton-text">PLANNING TRIP...</span>
          </div>
        )}

        {iframeLoading && !loading && (
          <div className="stage-skeleton">
            <span className="skeleton-text">LOADING MAP...</span>
          </div>
        )}

        {tripData?.embedUrl && (
          <iframe
            key={iframeKey}
            src={tripData.embedUrl}
            title="Google Maps"
            className="spatial-google-iframe"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={() => setIframeLoading(false)}
          ></iframe>
        )}
      </div>

      {/* Direct Google Maps Link Footer */}
      {mapLink && (
        <div className="spatial-footer-bar">
          <span className="snippet-label">LINK:</span>
          <code className="snippet-code">{mapLink}</code>
        </div>
      )}
    </motion.div>
  );
}
