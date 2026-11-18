import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import TripForm from './components/TripForm';
import MapEmbed from './components/MapEmbed';
import WeatherCard from './components/WeatherCard';
import ItineraryView from './components/ItineraryView';
import BackendInspector from './components/BackendInspector';
import { sendTripRequestToBackend, simulateTripPlan } from './services/api';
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
      showToast('✓ AI Route & Weather synthesized from backend tool!');
    } else {
      // Backend not running, use fallback data
      setTripData(result.fallbackData);
      setLastResponse(result.fallbackData);
      setBackendConnected(false);
      showToast('ℹ️ Local AI Route Engine generated route with live Google Maps embed.');
    }

    setLoading(false);
  };

  // Generate initial default trip on first mount for instant visual feedback
  useEffect(() => {
    handlePlanTrip();
  }, []);

  return (
    <div className="app-layout">
      <Header 
        backendConnected={backendConnected} 
        onToggleInspector={() => setShowInspector(!showInspector)}
        showInspector={showInspector}
      />

      {toastMessage && (
        <div className="toast-notification animate-fade-in" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}

      {showInspector && (
        <div className="inspector-container">
          <BackendInspector
            lastRequest={lastRequest}
            lastResponse={lastResponse}
            backendUrl={backendUrl}
            onClose={() => setShowInspector(false)}
          />
        </div>
      )}

      <main className="main-content">
        <div className="content-grid">
          {/* Left Column: Form Controls */}
          <div className="form-column">
            <TripForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handlePlanTrip}
              loading={loading}
              backendUrl={backendUrl}
              setBackendUrl={setBackendUrl}
            />

            {/* Weather Breakdown (if tripData present) */}
            {tripData?.weatherAnalysis && (
              <WeatherCard 
                weatherAnalysis={tripData.weatherAnalysis} 
                days={tripData.days} 
              />
            )}
          </div>

          {/* Right Column: Embedded Map & Itinerary */}
          <div className="display-column">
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

      <footer className="site-footer">
        <div className="footer-content">
          <p>© {new Date().getFullYear()} Tripper AI • Smart Weather-Aware Road Trip Architect</p>
          <p className="footer-sub">
            Built with modern web standards, Google Maps Embed API integration, and AI meteorological routing.
          </p>
        </div>
      </footer>
    </div>
  );
}
