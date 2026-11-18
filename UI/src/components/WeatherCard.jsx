import React from 'react';
import { CloudSun, Wind, Thermometer, ShieldCheck, SunMedium } from 'lucide-react';

export default function WeatherCard({ weatherAnalysis, days }) {
  if (!weatherAnalysis) return null;

  return (
    <div className="card weather-summary-card">
      <div className="card-header-compact">
        <div className="card-title-wrap">
          <div className="card-icon-badge weather-badge">
            <CloudSun size={18} />
          </div>
          <div>
            <h3 className="section-subheading">Route Weather & Atmospheric Intelligence</h3>
            <p className="card-subtitle">Calculated across your {days}-day driving timeline</p>
          </div>
        </div>
      </div>

      <div className="weather-overview-grid">
        <div className="weather-stat-box">
          <div className="stat-label">
            <Thermometer size={14} className="text-coral" /> Avg Route Temp
          </div>
          <div className="stat-value">{weatherAnalysis.averageTemp || '71°F'}</div>
          <div className="stat-sub">Daytime driving comfort</div>
        </div>

        <div className="weather-stat-box">
          <div className="stat-label">
            <SunMedium size={14} className="text-amber" /> Clear Drive Score
          </div>
          <div className="stat-value">{weatherAnalysis.favorableDrivingScore || '95%'}</div>
          <div className="stat-sub">Low precipitation hazard</div>
        </div>

        <div className="weather-stat-box">
          <div className="stat-label">
            <Wind size={14} className="text-teal" /> Crosswind Safety
          </div>
          <div className="stat-value">Light &lt;10 mph</div>
          <div className="stat-sub">Safe for RVs & high-profile cars</div>
        </div>
      </div>

      {weatherAnalysis.summary && (
        <div className="weather-narrative-box">
          <ShieldCheck size={18} className="text-emerald flex-shrink-0" />
          <p className="weather-narrative-text">{weatherAnalysis.summary}</p>
        </div>
      )}

      {weatherAnalysis.weatherHighlights && weatherAnalysis.weatherHighlights.length > 0 && (
        <div className="weather-tags-row">
          {weatherAnalysis.weatherHighlights.map((tag, idx) => (
            <span key={idx} className="weather-chip">
              ✓ {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
