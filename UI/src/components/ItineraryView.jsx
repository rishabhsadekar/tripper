import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { motionVariants } from '../design-tokens';

export default function ItineraryView({ itinerary = [] }) {
  if (!itinerary || itinerary.length === 0) return null;

  return (
    <motion.div 
      className="architectural-card"
      variants={motionVariants.fadeUp}
      initial="hidden"
      animate="visible"
    >
      <span className="crosshair-marker top-left">+</span>
      <span className="crosshair-marker top-right">+</span>
      <span className="crosshair-marker bottom-left">+</span>
      <span className="crosshair-marker bottom-right">+</span>

      <div className="itinerary-spine-minimal">
        {itinerary.map((leg, idx) => (
          <div key={idx} className="spine-row-minimal">
            <span className="spine-day-digit">D{leg.day}</span>
            <span className="spine-weather-icon">{leg.weather?.icon || '🌤️'}</span>
            <div className="spine-info-minimal">
              <span className="spine-title-minimal">{leg.title}</span>
              <span className="spine-sub-minimal">
                {leg.weather?.temperature} · {leg.estimatedDriveTime}
              </span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
