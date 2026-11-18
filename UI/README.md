# 🚗 Tripper AI - Smart Weather-Aware Road Trip Planner

An intelligent, modern user interface for road tripping that factors in weather conditions, driving duration, scenic corridors, and pacing. It connects to your AI backend tool and dynamically embeds interactive Google Maps routes directly in the web app.

![Tripper AI UI Overview](preview.png)

---

## ✨ Features

- **Route & Duration Inputs**:
  - **Starting Location** with autocomplete & popular hub suggestions.
  - **Destination Location** with autocomplete & scenic destination suggestions.
  - **Days on Road Trip**: Synchronized interactive slider & numeric input (1–21+ days) with quick duration presets (Weekend, 5 Days, 1 Week, 2 Weeks).
- **Weather & AI Environmental Factors**:
  - 🛡️ **Avoid Severe Weather**: Bypasses heavy rain, storms, flash floods, or high-elevation blizzard hazards.
  - 🌲 **Prioritize Scenic Byways**: Prefers national park corridors, coastlines, and scenic passes over congested interstates.
  - ☀️ **Sunshine Optimization**: Schedules daytime driving hours around peak visibility and clear skies.
  - ⚡ **EV Fast Charger Corridors**: Includes 150kW+ high-speed charging hubs.
  - 🚗 **Driving Pace**: Configurable relaxed (3–4 hrs/day), balanced (5–6 hrs/day), or ambitious (7–8 hrs/day).
- **Embedded Google Maps Experience**:
  - Dynamically embeds the Google Maps route in an interactive `<iframe>`.
  - Supports standard directions URLs, custom embed URLs, and waypoints without requiring a paid API key.
  - Controls for fullscreen expansion, map reloading, one-click link copying, and direct "Open in Google Maps" external navigation.
- **Meteorological Intelligence & Daily Breakdown**:
  - Comprehensive weather analysis (average route temperature, clear-drive confidence score, crosswind advisories).
  - Day-by-day itinerary timeline with weather conditions, estimated driving hours, and scenic roadside attractions.
- **Backend Tool Integration & Payload Inspector**:
  - Live toggleable API Inspector modal displaying exact JSON request and response payloads.
  - Configurable backend endpoint URL (supports local Python/FastAPI/Node servers or cloud endpoints).
  - Seamless fallback to the built-in AI route engine if the backend is temporarily offline during UI design.

---

## 🚀 Quick Start

### 1. Run the Frontend UI

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

### 2. Run the AI Backend Tool

A ready-to-run Python backend tool is included in `backend/server.py`:

```bash
# Start the backend tool (runs on port 5000)
npm run backend
# or: python backend/server.py 5000
```

The frontend is already configured with a proxy in `vite.config.js` to automatically route `/api/plan-trip` to `http://127.0.0.1:5000`.

---

## 🔌 Backend API Specification

Your backend tool should expose a `POST` endpoint (default `/api/plan-trip`).

### Request Payload Sent by UI:

```json
{
  "startLocation": "San Francisco, CA",
  "endLocation": "Seattle, WA",
  "days": 5,
  "weatherPreferences": {
    "avoidSevereWeather": true,
    "scenicRoads": true,
    "preferSunny": true,
    "evFriendly": false
  },
  "pace": "balanced",
  "interests": []
}
```

### Expected Response from Backend Tool:

```json
{
  "status": "success",
  "tripTitle": "San Francisco, CA to Seattle, WA (5 Day Journey)",
  "googleMapsUrl": "https://www.google.com/maps/dir/?api=1&origin=San+Francisco,+CA&destination=Seattle,+WA",
  "embedUrl": "https://maps.google.com/maps?saddr=San+Francisco,+CA&daddr=Seattle,+WA&output=embed",
  "weatherAnalysis": {
    "summary": "Weather conditions along route are favorable. Route optimized away from precipitation zones.",
    "averageTemp": "68°F",
    "favorableDrivingScore": "94%",
    "weatherHighlights": [
      "Clear skies prioritized",
      "Scenic coastal corridors selected"
    ]
  },
  "metrics": {
    "estimatedMiles": "1,200 - 1,450 mi",
    "dailyDrivingPace": "Balanced",
    "scenicRating": "4.9 / 5.0"
  },
  "dailyItinerary": [
    {
      "day": 1,
      "title": "Depart from San Francisco, CA",
      "weather": {
        "icon": "☀️",
        "forecast": "Sunny & Mild",
        "temperature": "71°F",
        "wind": "5 mph NW"
      },
      "estimatedDriveTime": "5.5 hrs",
      "activity": "Begin journey heading north on US-101. Coastal redwoods cruise.",
      "recommendedStop": "Scenic Rest Area & Viewpoint (Mile 140)"
    }
  ]
}
```

> **Note on Google Maps Embedding**:
> If your backend supplies either `embedUrl` (`https://maps.google.com/maps?saddr=...&daddr=...&output=embed`) or a standard directions URL `googleMapsUrl` (`https://www.google.com/maps/dir/?api=1&origin=...&destination=...`), the frontend automatically formats it for seamless embedding inside the interactive `<iframe>`.
