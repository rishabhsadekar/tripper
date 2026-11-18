import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import TripForm from './components/TripForm';
import MapEmbed from './components/MapEmbed';
import WeatherCard from './components/WeatherCard';
import ItineraryView from './components/ItineraryView';
import BackendInspector from './components/BackendInspector';
import DesignTokensModal from './components/DesignTokensModal';
import { sendTripRequestToBackend } from './services/api';
import './tokens.css';
import './App.css';

export default function App() {
  const [formData, setFormData] = useState({
    startLocation: 'San Francisco, CA',
    endLocation: 'Seattle, WA',
    days: 5,
    weatherPreferences: {
      avoidSevereWeather: true,
      scenicRoads: true,
      preferSunny: true,
      evFriendly: false
    },
    pace: 'balanced'
  });

  const [backendUrl, setBackendUrl] = useState('/api/plan-trip');
  const [tripData, setTripData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [showTokens, setShowTokens] = useState(false);
  const [lastRequest, setLastRequest] = useState(null);
  const [lastResponse, setLastResponse] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handlePlanTrip = async () => {
    setLoading(true);
    setLastRequest({ ...formData });

    const result = await sendTripRequestToBackend(formData, backendUrl);
    
    if (result.success) {
      setTripData(result.data);
      setLastResponse(result.data);
      setBackendConnected(true);
      showToast('✓ AI Route & Google Maps spatial embed synthesized from backend tool');
    } else {
      setTripData(result.fallbackData);
      setLastResponse(result.fallbackData);
      setBackendConnected(false);
      showToast('ℹ️ Local AI Route Engine generated route with live Google Maps embed');
    }

    setLoading(false);
  };

  // Generate initial default expedition on load for immediate interactive experience
  useEffect(() => {
    handlePlanTrip();
  }, []);

  return (
    <div className="studio-root">
      {/* Subtle Atmospheric Lighting Accent */}
      <div className="atmospheric-ambient-light" aria-hidden="true"></div>

      {/* Studio Header */}
      <Header 
        backendConnected={backendConnected}
        onToggleInspector={() => setShowInspector(!showInspector)}
        showInspector={showInspector}
        onToggleTokens={() => setShowTokens(!showTokens)}
        showTokens={showTokens}
      />

      {/* Floating System Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="studio-toast"
            role="status"
          >
            <span className="toast-dot"></span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible API Inspector */}
      <AnimatePresence>
        {showInspector && (
          <div className="inspector-wrap-outer">
            <BackendInspector
              lastRequest={lastRequest}
              lastResponse={lastResponse}
              backendUrl={backendUrl}
              onClose={() => setShowInspector(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Design Tokens Modal */}
      <DesignTokensModal 
        isOpen={showTokens} 
        onClose={() => setShowTokens(false)} 
      />

      {/* Bold Editorial Hero Section */}
      <HeroSection />

      {/* Primary Workspace Grid */}
      <main className="studio-main">
        <div className="studio-grid">
          {/* Left Column: Parametric Route Input & Weather */}
          <div className="column-controls">
            <TripForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handlePlanTrip}
              loading={loading}
              backendUrl={backendUrl}
              setBackendUrl={setBackendUrl}
            />

            {tripData?.weatherAnalysis && (
              <WeatherCard 
                weatherAnalysis={tripData.weatherAnalysis}
                days={tripData.days}
              />
            )}
          </div>

          {/* Right Column: Spatial Google Maps Viewport & Itinerary */}
          <div className="column-viewport">
            <MapEmbed 
              tripData={tripData}
              loading={loading}
            />

            {tripData?.dailyItinerary && (
              <ItineraryView itinerary={tripData.dailyItinerary} />
            )}
          </div>
        </div>
      </main>

      {/* Architectural Studio Footer */}
      <footer className="studio-footer">
        <div className="footer-interior">
          <div className="footer-brand-meta">
            <span className="footer-logo">TRIPPER // STUDIO</span>
            <span className="footer-tagline">
              Weather-Intelligent Spatial Highway Routing • Google Maps Embed Platform
            </span>
          </div>
          <div className="footer-status-row">
            <span className="meta-coord">[ 37.7749° N, 122.4194° W ]</span>
            <span className="meta-sep">•</span>
            <span className="meta-clock">ACTIVE SPATIAL ENGINE v1.2</span>
            <span className="meta-sep">•</span>
            <span className="meta-license">PROPRIETARY SPECIFICATION</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
