import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Settings } from 'lucide-react';
import { motionVariants } from '../design-tokens';

const PRESETS = [
  { name: 'Geology', start: 'Houston, TX', end: 'San Francisco, CA', wantToSee: 'Cool geological formations' },
  { name: 'Coast', start: 'San Francisco, CA', end: 'Seattle, WA', wantToSee: 'Coastal viewpoints' },
  { name: 'Red Rocks', start: 'Denver, CO', end: 'Moab, UT', wantToSee: 'Red rock canyons' },
  { name: 'Route 66', start: 'Chicago, IL', end: 'Santa Monica, CA', wantToSee: 'Classic roadside stops' },
];

export default function TripForm({
  formData,
  setFormData,
  onSubmit,
  loading,
  backendUrl,
  setBackendUrl,
}) {
  const [showConfig, setShowConfig] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.start.trim() || !formData.end.trim()) return;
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

      <div className="presets-row-minimal">
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className={`preset-pill-minimal ${formData.start === preset.start && formData.end === preset.end ? 'is-active' : ''}`}
            onClick={() => {
              handleChange('start', preset.start);
              handleChange('end', preset.end);
              handleChange('wantToSee', preset.wantToSee);
            }}
          >
            {preset.name}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="console-form">
        <div className="inputs-stacked">
          <div className="field-minimal">
            <label htmlFor="start" className="label-minimal">LEAVING FROM</label>
            <input
              id="start"
              name="start"
              type="text"
              className="studio-input"
              placeholder="Houston, TX"
              value={formData.start}
              onChange={(e) => handleChange('start', e.target.value)}
              required
            />
          </div>

          <div className="field-minimal">
            <label htmlFor="end" className="label-minimal">DESTINATION</label>
            <input
              id="end"
              name="end"
              type="text"
              className="studio-input"
              placeholder="San Francisco, CA"
              value={formData.end}
              onChange={(e) => handleChange('end', e.target.value)}
              required
            />
          </div>

          <div className="field-minimal">
            <label htmlFor="wantToSee" className="label-minimal">WANT TO SEE</label>
            <input
              id="wantToSee"
              name="wantToSee"
              type="text"
              className="studio-input"
              placeholder="Cool geological formations"
              value={formData.wantToSee}
              onChange={(e) => handleChange('wantToSee', e.target.value)}
            />
          </div>

          <div className="inputs-split">
            <div className="field-minimal">
              <label htmlFor="car" className="label-minimal">CAR</label>
              <input
                id="car"
                name="car"
                type="text"
                className="studio-input"
                placeholder="Minivan"
                value={formData.car}
                onChange={(e) => handleChange('car', e.target.value)}
              />
            </div>
            <div className="field-minimal">
              <label htmlFor="people" className="label-minimal">PEOPLE</label>
              <input
                id="people"
                name="people"
                type="number"
                min="1"
                max="15"
                className="studio-input"
                value={formData.people}
                onChange={(e) => handleChange('people', Math.max(1, parseInt(e.target.value, 10) || 1))}
              />
            </div>
          </div>

          <div className="field-minimal">
            <label htmlFor="allergies" className="label-minimal">ALLERGIES</label>
            <input
              id="allergies"
              name="allergies"
              type="text"
              className="studio-input"
              placeholder="None"
              value={formData.allergies}
              onChange={(e) => handleChange('allergies', e.target.value)}
            />
          </div>
        </div>

        <p className="plan-hint">
          Planning checks the weather and the driving route. It usually takes a minute.
        </p>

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

        <motion.button
          type="submit"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading || !formData.start.trim() || !formData.end.trim()}
          className="btn-master-submit"
        >
          {loading ? (
            <>
              <RefreshCw size={15} className="animate-spin" />
              <span>PLANNING...</span>
            </>
          ) : (
            <span>GENERATE ROUTE</span>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}
