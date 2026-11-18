import React from 'react';
import { Calendar, Clock, MapPin, Navigation, Sparkles, Coffee } from 'lucide-react';

export default function ItineraryView({ itinerary = [] }) {
  if (!itinerary || itinerary.length === 0) return null;

  return (
    <div className="card itinerary-card">
      <div className="card-header-compact">
        <div className="card-title-wrap">
          <div className="card-icon-badge itinerary-badge">
            <Calendar size={18} />
          </div>
          <div>
            <h3 className="section-subheading">Day-by-Day Road Trip Breakdown</h3>
            <p className="card-subtitle">AI-curated legs tailored to your pacing and daytime sunlight</p>
          </div>
        </div>
      </div>

      <div className="itinerary-timeline">
        {itinerary.map((item, idx) => (
          <div key={idx} className="timeline-node">
            {/* Left Day Pill */}
            <div className="node-day-marker">
              <span className="day-number">Day {item.day}</span>
              <span className="weather-emoji">{item.weather?.icon || '🌤️'}</span>
            </div>

            {/* Right Card Content */}
            <div className="node-content">
              <div className="node-header">
                <h4 className="node-title">{item.title}</h4>
                <div className="node-weather-badges">
                  <span className="weather-pill">
                    {item.weather?.forecast} • {item.weather?.temperature}
                  </span>
                  <span className="drive-time-pill">
                    <Clock size={12} /> {item.estimatedDriveTime}
                  </span>
                </div>
              </div>

              <p className="node-activity">{item.activity}</p>

              {item.recommendedStop && (
                <div className="node-stop-callout">
                  <Coffee size={14} className="text-amber" />
                  <span><strong>Suggested Stop:</strong> {item.recommendedStop}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
