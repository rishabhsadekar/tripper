import React, { useState } from 'react';
import { 
  MapPin, 
  Calendar, 
  CloudSun, 
  Send, 
  Sparkles, 
  Sliders, 
  Zap, 
  Car, 
  Trees, 
  Compass, 
  ChevronDown, 
  ChevronUp,
  Settings,
  Sun,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

const POPULAR_PRESETS = [
  {
    name: 'Pacific Coast Classic',
    start: 'San Francisco, CA',
    end: 'Seattle, WA',
    days: 5,
    tag: 'Coastal & Redwoods'
  },
  {
    name: 'Historic Route 66',
    start: 'Chicago, IL',
    end: 'Santa Monica, CA',
    days: 8,
    tag: 'Iconic Americana'
  },
  {
    name: 'Rocky Mountain Vista',
    start: 'Denver, CO',
    end: 'Moab, UT',
    days: 4,
    tag: 'Alpine & Red Rocks'
  },
  {
    name: 'Blue Ridge Parkway',
    start: 'Charlottesville, VA',
    end: 'Asheville, NC',
    days: 3,
    tag: 'Appalachian Views'
  }
];

export default function TripForm({ 
  formData, 
  setFormData, 
  onSubmit, 
  loading, 
  backendUrl, 
  setBackendUrl 
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedWeatherChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      weatherPreferences: {
        ...prev.weatherPreferences,
        [key]: value
      }
    }));
  };

  const handleApplyPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      startLocation: preset.start,
      endLocation: preset.end,
      days: preset.days
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.startLocation.trim() || !formData.endLocation.trim()) return;
    onSubmit();
  };

  return (
    <div className="card form-card">
      <div className="card-header">
        <div className="card-title-wrap">
          <div className="card-icon-badge">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="card-title">Plan Your AI Road Trip</h2>
            <p className="card-subtitle">Input your route, duration, and weather preferences</p>
          </div>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="presets-bar">
        <span className="presets-label">Popular Trips:</span>
        <div className="presets-list">
          {POPULAR_PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className="preset-chip"
              onClick={() => handleApplyPreset(p)}
              title={`${p.name}: ${p.start} -> ${p.end} (${p.days}d)`}
            >
              <span className="preset-name">{p.name}</span>
              <span className="preset-days">{p.days}d</span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="trip-form" noValidate>
        {/* Start and Destination Row */}
        <div className="form-grid-2">
          {/* Start Location */}
          <div className="form-group">
            <label htmlFor="startLocation" className="field-label">
              <span className="field-label-text">
                <MapPin size={16} className="text-emerald" /> Starting Location
              </span>
              <span className="required-star" aria-hidden="true">*</span>
            </label>
            <div className="input-affix-wrapper">
              <input
                id="startLocation"
                name="startLocation"
                type="text"
                className="form-input"
                placeholder="e.g. San Francisco, CA"
                value={formData.startLocation}
                onChange={(e) => handleChange('startLocation', e.target.value)}
                required
                autoComplete="address-level2"
                list="popular-starts"
              />
            </div>
            <datalist id="popular-starts">
              <option value="San Francisco, CA" />
              <option value="New York, NY" />
              <option value="Seattle, WA" />
              <option value="Chicago, IL" />
              <option value="Denver, CO" />
              <option value="Austin, TX" />
              <option value="Los Angeles, CA" />
              <option value="Miami, FL" />
            </datalist>
          </div>

          {/* End Location */}
          <div className="form-group">
            <label htmlFor="endLocation" className="field-label">
              <span className="field-label-text">
                <Compass size={16} className="text-coral" /> Destination Location
              </span>
              <span className="required-star" aria-hidden="true">*</span>
            </label>
            <div className="input-affix-wrapper">
              <input
                id="endLocation"
                name="endLocation"
                type="text"
                className="form-input"
                placeholder="e.g. Seattle, WA or Las Vegas, NV"
                value={formData.endLocation}
                onChange={(e) => handleChange('endLocation', e.target.value)}
                required
                autoComplete="address-level2"
                list="popular-destinations"
              />
            </div>
            <datalist id="popular-destinations">
              <option value="Seattle, WA" />
              <option value="San Diego, CA" />
              <option value="Las Vegas, NV" />
              <option value="Yellowstone National Park, WY" />
              <option value="Grand Canyon, AZ" />
              <option value="New Orleans, LA" />
              <option value="Portland, OR" />
              <option value="Nashville, TN" />
            </datalist>
          </div>
        </div>

        {/* Days on Road Trip */}
        <div className="form-group days-group">
          <div className="days-label-row">
            <label htmlFor="daysInput" className="field-label">
              <span className="field-label-text">
                <Calendar size={16} className="text-blue" /> Days on Road Trip
              </span>
              <span className="required-star" aria-hidden="true">*</span>
            </label>
            <div className="days-counter-badge">
              <span className="days-val">{formData.days}</span>
              <span className="days-unit">{formData.days === 1 ? 'day' : 'days'}</span>
            </div>
          </div>

          <div className="slider-container">
            <input
              id="daysInput"
              name="days"
              type="range"
              min="1"
              max="21"
              step="1"
              value={formData.days}
              onChange={(e) => handleChange('days', parseInt(e.target.value, 10))}
              className="range-slider"
              aria-label="Days on the road trip slider"
            />
            <div className="slider-ticks">
              <span>1 Day</span>
              <span>3 Days</span>
              <span>7 Days (1 Wk)</span>
              <span>14 Days (2 Wk)</span>
              <span>21 Days</span>
            </div>
          </div>

          {/* Quick Days Selector Pills */}
          <div className="quick-days-pills">
            {[2, 3, 5, 7, 10, 14].map((d) => (
              <button
                key={d}
                type="button"
                className={`pill-btn ${formData.days === d ? 'active' : ''}`}
                onClick={() => handleChange('days', d)}
              >
                {d} Days
              </button>
            ))}
          </div>
        </div>

        {/* Weather & Environmental Factors Accordion */}
        <fieldset className="weather-factors-fieldset">
          <legend className="sr-only">Weather and Driving Preferences</legend>
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => setShowAdvanced(!showAdvanced)}
            aria-expanded={showAdvanced}
          >
            <div className="accordion-trigger-title">
              <CloudSun size={18} className="text-amber" />
              <span>Weather, Route & Environmental Factors</span>
              <span className="badge-tag">AI Factor Tuning</span>
            </div>
            {showAdvanced ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {showAdvanced && (
            <div className="accordion-content">
              {/* Weather Checkboxes */}
              <div className="factors-grid">
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={formData.weatherPreferences.avoidSevereWeather}
                    onChange={(e) => handleNestedWeatherChange('avoidSevereWeather', e.target.checked)}
                  />
                  <div className="checkbox-info">
                    <span className="checkbox-title">
                      <ShieldCheck size={16} className="text-emerald" /> Avoid Severe Weather
                    </span>
                    <span className="checkbox-desc">Reroute away from active storm fronts, flash floods, or heavy snow.</span>
                  </div>
                </label>

                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={formData.weatherPreferences.scenicRoads}
                    onChange={(e) => handleNestedWeatherChange('scenicRoads', e.target.checked)}
                  />
                  <div className="checkbox-info">
                    <span className="checkbox-title">
                      <Trees size={16} className="text-teal" /> Prioritize Scenic Byways
                    </span>
                    <span className="checkbox-desc">Prefer national park corridors, coastlines, and mountain passes over dull interstates.</span>
                  </div>
                </label>

                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={formData.weatherPreferences.preferSunny}
                    onChange={(e) => handleNestedWeatherChange('preferSunny', e.target.checked)}
                  />
                  <div className="checkbox-info">
                    <span className="checkbox-title">
                      <Sun size={16} className="text-amber" /> Sunshine Optimization
                    </span>
                    <span className="checkbox-desc">Schedule driving hours around highest daytime clear-sky visibility.</span>
                  </div>
                </label>

                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={formData.weatherPreferences.evFriendly}
                    onChange={(e) => handleNestedWeatherChange('evFriendly', e.target.checked)}
                  />
                  <div className="checkbox-info">
                    <span className="checkbox-title">
                      <Zap size={16} className="text-blue" /> EV Fast Charger Stops
                    </span>
                    <span className="checkbox-desc">Include reliable 150kW+ charging corridors along the route.</span>
                  </div>
                </label>
              </div>

              {/* Driving Pace */}
              <div className="pace-selector-wrap">
                <label className="field-label-text">
                  <Car size={16} /> Daily Driving Pace
                </label>
                <div className="radio-group-pace">
                  {[
                    { id: 'relaxed', label: 'Relaxed', desc: '3–4 hrs/day' },
                    { id: 'balanced', label: 'Balanced', desc: '5–6 hrs/day' },
                    { id: 'ambitious', label: 'Ambitious', desc: '7–8 hrs/day' }
                  ].map((p) => (
                    <label 
                      key={p.id} 
                      className={`pace-option ${formData.pace === p.id ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="pace"
                        value={p.id}
                        checked={formData.pace === p.id}
                        onChange={(e) => handleChange('pace', e.target.value)}
                        className="sr-only"
                      />
                      <span className="pace-name">{p.label}</span>
                      <span className="pace-desc">{p.desc}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </fieldset>

        {/* Backend Endpoint Settings Accordion */}
        <div className="backend-config-section">
          <button
            type="button"
            className="config-toggle-btn"
            onClick={() => setShowConfig(!showConfig)}
          >
            <Settings size={14} />
            <span>Backend Tool API Endpoint ({backendUrl})</span>
            {showConfig ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showConfig && (
            <div className="config-box">
              <label htmlFor="backendUrlInput" className="config-label">
                Target Backend Tool URL (Receives JSON & returns Google Maps link):
              </label>
              <div className="config-input-row">
                <input
                  id="backendUrlInput"
                  type="text"
                  className="config-input"
                  value={backendUrl}
                  onChange={(e) => setBackendUrl(e.target.value)}
                  placeholder="/api/plan-trip or http://127.0.0.1:5000/api/plan-trip"
                />
                <button
                  type="button"
                  className="btn-reset"
                  onClick={() => setBackendUrl('/api/plan-trip')}
                >
                  Reset Default
                </button>
              </div>
              <p className="config-hint">
                Sends <code>startLocation</code>, <code>endLocation</code>, <code>days</code>, and <code>weatherPreferences</code>.
                If offline, the UI automatically provides an instant simulated route so development is never blocked.
              </p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !formData.startLocation.trim() || !formData.endLocation.trim()}
          className="btn-submit-trip"
        >
          {loading ? (
            <>
              <RefreshCw size={20} className="animate-spin" />
              <span>Analyzing Weather & Crafting Road Trip...</span>
            </>
          ) : (
            <>
              <Send size={20} />
              <span>Generate AI Road Trip & Map</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
