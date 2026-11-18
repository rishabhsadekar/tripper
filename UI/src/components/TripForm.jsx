import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Calendar, 
  CloudSun, 
  Send, 
  RefreshCw,
  ChevronDown, 
  ChevronUp,
  Settings
} from 'lucide-react';
import { motionVariants } from '../design-tokens';

const PRESETS = [
  { name: 'PCH', start: 'San Francisco, CA', end: 'Seattle, WA', days: 5 },
  { name: 'Route 66', start: 'Chicago, IL', end: 'Santa Monica, CA', days: 8 },
  { name: 'Red Rocks', start: 'Denver, CO', end: 'Moab, UT', days: 4 },
  { name: 'Blue Ridge', start: 'Charlottesville, VA', end: 'Asheville, NC', days: 3 }
];

export default function TripForm({ 
  formData, 
  setFormData, 
  onSubmit, 
  loading, 
  backendUrl, 
  setBackendUrl 
}) {
  const [showOptions, setShowOptions] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleToggle = (key) => {
    setFormData(prev => ({
      ...prev,
      weatherPreferences: {
        ...prev.weatherPreferences,
        [key]: !prev.weatherPreferences[key]
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.startLocation.trim() || !formData.endLocation.trim()) return;
    onSubmit();
  };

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

      {/* Quick Presets */}
      <div className="presets-row-minimal">
        {PRESETS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            className={`preset-pill-minimal ${formData.startLocation === p.start && formData.endLocation === p.end ? 'is-active' : ''}`}
            onClick={() => {
              handleChange('startLocation', p.start);
              handleChange('endLocation', p.end);
              handleChange('days', p.days);
            }}
          >
            {p.name} · {p.days}d
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="console-form">
        {/* Origin & Destination */}
        <div className="inputs-stacked">
          <div className="field-minimal">
            <label htmlFor="startLocation" className="label-minimal">ORIGIN</label>
            <input
              id="startLocation"
              name="startLocation"
              type="text"
              className="studio-input"
              placeholder="San Francisco, CA"
              value={formData.startLocation}
              onChange={(e) => handleChange('startLocation', e.target.value)}
              required
            />
          </div>

          <div className="field-minimal">
            <label htmlFor="endLocation" className="label-minimal">DESTINATION</label>
            <input
              id="endLocation"
              name="endLocation"
              type="text"
              className="studio-input"
              placeholder="Seattle, WA"
              value={formData.endLocation}
              onChange={(e) => handleChange('endLocation', e.target.value)}
              required
            />
          </div>
        </div>

        {/* Days Slider */}
        <div className="slider-minimal-box">
          <div className="slider-header-minimal">
            <span className="label-minimal">DURATION</span>
            <span className="days-callout">{formData.days} {formData.days === 1 ? 'DAY' : 'DAYS'}</span>
          </div>
          <input
            id="daysInput"
            name="days"
            type="range"
            min="1"
            max="14"
            step="1"
            value={formData.days}
            onChange={(e) => handleChange('days', parseInt(e.target.value, 10))}
            className="studio-range-slider"
          />
        </div>

        {/* Weather & Factors Minimal Toggles */}
        <div className="options-container">
          <button
            type="button"
            className="options-toggle-btn"
            onClick={() => setShowOptions(!showOptions)}
          >
            <span className="label-minimal">WEATHER FACTORS</span>
            {showOptions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          <AnimatePresence>
            {showOptions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="toggles-grid-minimal"
              >
                {[
                  { key: 'avoidSevereWeather', label: 'Avoid Storms' },
                  { key: 'scenicRoads', label: 'Scenic Bias' },
                  { key: 'preferSunny', label: 'Sunlight Focus' },
                  { key: 'evFriendly', label: 'EV Corridors' }
                ].map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`toggle-chip ${formData.weatherPreferences[opt.key] ? 'is-active' : ''}`}
                    onClick={() => handleToggle(opt.key)}
                  >
                    <span className="chip-indicator"></span>
                    {opt.label}
                  </button>
                ))}

                <div className="pace-row-minimal">
                  {['relaxed', 'balanced', 'ambitious'].map(p => (
                    <button
                      key={p}
                      type="button"
                      className={`pace-pill ${formData.pace === p ? 'is-active' : ''}`}
                      onClick={() => handleChange('pace', p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Endpoint Toggle */}
        <div className="endpoint-minimal">
          <button
            type="button"
            className="endpoint-btn-minimal"
            onClick={() => setShowConfig(!showConfig)}
          >
            <Settings size={11} />
            <span>Endpoint: {backendUrl}</span>
          </button>
          {showConfig && (
            <input
              type="text"
              className="studio-input sm"
              value={backendUrl}
              onChange={(e) => setBackendUrl(e.target.value)}
            />
          )}
        </div>

        {/* Submit */}
        <motion.button
          type="submit"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading || !formData.startLocation.trim() || !formData.endLocation.trim()}
          className="btn-master-submit"
        >
          {loading ? (
            <>
              <RefreshCw size={15} className="animate-spin" />
              <span>ROUTING...</span>
            </>
          ) : (
            <span>GENERATE ROUTE</span>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}
