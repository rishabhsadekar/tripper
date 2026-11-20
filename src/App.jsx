import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HeroSection from './components/HeroSection';
import TripForm from './components/TripForm';
import MapEmbed from './components/MapEmbed';
import TripSummary from './components/WeatherCard';
import ItineraryView from './components/ItineraryView';
import BackendInspector from './components/BackendInspector';
import DesignTokensModal from './components/DesignTokensModal';
import { sendTripRequestToBackend } from './services/api';
import './tokens.css';
import './App.css';

export default function App() {
  const [formData, setFormData] = useState({
    start: 'Houston, TX',
    end: 'San Francisco, CA',
    wantToSee: 'Cool geological formations',
    car: 'Minivan',
    people: 5,
    allergies: 'None',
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
      showToast('Route ready');
    } else {
      setLastResponse({ error: result.error });
      showToast(result.error || 'Could not plan the trip');
    }

    setLoading(false);
  };

  useEffect(() => {
    const healthUrl = backendUrl.replace(/\/plan-trip\/?$/, '/health');
    let cancelled = false;
    fetch(healthUrl)
      .then((response) => {
        if (!cancelled) setBackendConnected(response.ok);
      })
      .catch(() => {
        if (!cancelled) setBackendConnected(false);
      });
    return () => {
      cancelled = true;
    };
  }, [backendUrl]);

  return (
    <div className="studio-root">
      {/* Subtle Atmospheric Lighting Accent */}
      <div className="atmospheric-ambient-light" aria-hidden="true"></div>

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

            {tripData && (
              <TripSummary trip={tripData} />
            )}
          </div>

          {/* Right Column: Spatial Google Maps Viewport & Itinerary */}
          <div className="column-viewport">
            <MapEmbed 
              tripData={tripData}
              loading={loading}
            />

            {tripData && (
              <ItineraryView trip={tripData} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
