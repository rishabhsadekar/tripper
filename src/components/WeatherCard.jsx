import React from 'react';
import { motion } from 'framer-motion';
import { motionVariants } from '../design-tokens';

export default function WeatherCard({ weatherAnalysis }) {
  if (!weatherAnalysis) return null;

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
          <span className="sensor-k">AVG TEMP</span>
          <span className="sensor-val">{weatherAnalysis.averageTemp || '71°F'}</span>
        </div>

        <div className="sensor-box">
          <span className="sensor-k">CLEAR DRIVE</span>
          <span className="sensor-val text-emerald">{weatherAnalysis.favorableDrivingScore || '96%'}</span>
        </div>

        <div className="sensor-box">
          <span className="sensor-k">CROSSWIND</span>
          <span className="sensor-val">&lt; 10 MPH</span>
        </div>
      </div>
    </motion.div>
  );
}
