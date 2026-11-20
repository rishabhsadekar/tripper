import React from 'react';
import { motion } from 'framer-motion';
import { motionVariants } from '../design-tokens';

function formatAmount(value, suffix) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return `${amount.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${suffix}`;
}

export default function TripSummary({ trip }) {
  if (!trip) return null;

  const stopCount = Array.isArray(trip.stops) ? trip.stops.length : 0;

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

      <div className="sensor-metrics-grid">
        <div className="sensor-box">
          <span className="sensor-k">DISTANCE</span>
          <span className="sensor-val">{formatAmount(trip.distance, 'mi')}</span>
        </div>
        <div className="sensor-box">
          <span className="sensor-k">DRIVE TIME</span>
          <span className="sensor-val">{formatAmount(trip.time, 'hrs')}</span>
        </div>
        <div className="sensor-box">
          <span className="sensor-k">STOPS</span>
          <span className="sensor-val text-sky">{stopCount}</span>
        </div>
      </div>
    </motion.div>
  );
}
