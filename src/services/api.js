/**
 * API service for communicating with the AI Road Trip Backend Tool
 */

/**
 * Transforms any Google Maps link into an embeddable iframe URL.
 * Handles standard Google directions URLs, search URLs, or direct embed URLs.
 */
export function formatGoogleMapsEmbedUrl(rawUrl, startLocation = '', endLocation = '') {
  if (!rawUrl && (!startLocation || !endLocation)) {
    return 'https://maps.google.com/maps?q=United+States&output=embed';
  }

  // If already an embed URL
  if (rawUrl && (rawUrl.includes('output=embed') || rawUrl.includes('/maps/embed'))) {
    return rawUrl;
  }

  // If rawUrl is a Google directions URL like https://www.google.com/maps/dir/?api=1&origin=SF&destination=Seattle
  if (rawUrl && rawUrl.includes('/maps/dir/')) {
    try {
      const parsed = new URL(rawUrl);
      const origin = parsed.searchParams.get('origin');
      const destination = parsed.searchParams.get('destination');
      if (origin && destination) {
        return `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(destination)}&output=embed`;
      }
    } catch {
      // Fall through to fallback
    }
  }

  // Direct origin & destination fallback
  const startParam = encodeURIComponent(startLocation || 'San Francisco, CA');
  const endParam = encodeURIComponent(endLocation || 'Seattle, WA');
  return `https://maps.google.com/maps?saddr=${startParam}&daddr=${endParam}&output=embed`;
}

/**
 * Built-in AI Route Simulator for instant testing without running backend
 */
export function simulateTripPlan(payload) {
  const { startLocation, endLocation, days = 5, weatherPreferences = {}, pace = 'balanced', interests = [] } = payload;
  const numDays = Math.max(1, Math.min(Number(days), 30));

  const encodedStart = encodeURIComponent(startLocation);
  const encodedEnd = encodeURIComponent(endLocation);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodedStart}&destination=${encodedEnd}`;
  const embedUrl = `https://maps.google.com/maps?saddr=${encodedStart}&daddr=${encodedEnd}&output=embed`;

  const weatherConditions = [
    { icon: '☀️', condition: 'Sunny & Crisp', temp: '72°F', wind: '6 mph W', rainRisk: '0%' },
    { icon: '🌤️', condition: 'Mild & Clear', temp: '68°F', wind: '8 mph SW', rainRisk: '5%' },
    { icon: '⛅', condition: 'Passing Clouds', temp: '64°F', wind: '10 mph NW', rainRisk: '15%' },
    { icon: '🌞', condition: 'Warm & Dry', temp: '77°F', wind: '5 mph S', rainRisk: '0%' },
    { icon: '🌄', condition: 'Golden Sunset', temp: '69°F', wind: '7 mph W', rainRisk: '0%' }
  ];

  const paceHoursMap = {
    relaxed: '3.5 hrs / day',
    balanced: '5.5 hrs / day',
    ambitious: '7.5 hrs / day'
  };

  const dailyItinerary = [];
  for (let i = 1; i <= numDays; i++) {
    const w = weatherConditions[(i - 1) % weatherConditions.length];
    let title = `Day ${i}: Waypoint Exploration`;
    let activity = `Scenic road cruise. Scheduled rest stops, food destinations, and local vista overlooks.`;
    
    if (i === 1) {
      title = `Day 1: Departure from ${startLocation}`;
      activity = `Embark on the road trip! Morning departure with optimal daylight and low traffic window.`;
    } else if (i === numDays) {
      title = `Day ${numDays}: Final Scenic Approach into ${endLocation}`;
      activity = `Final scenic drive arriving at destination ${endLocation}. Unwind and explore destination highlights.`;
    }

    dailyItinerary.push({
      day: i,
      title,
      activity,
      weather: {
        icon: w.icon,
        forecast: w.condition,
        temperature: w.temp,
        wind: w.wind,
        rainRisk: w.rainRisk,
        roadCondition: weatherPreferences.avoidSevereWeather ? 'Dry & Optimal' : 'Normal Conditions'
      },
      estimatedDriveTime: paceHoursMap[pace] || '5.0 hrs / day',
      recommendedStop: `Scenic Overlook & Fuel Break (Approx. Mile ${i * 125})`
    });
  }

  const weatherHighlights = [];
  if (weatherPreferences.avoidSevereWeather) {
    weatherHighlights.push('Precipitation and storm fronts diverted around');
  }
  if (weatherPreferences.scenicRoads) {
    weatherHighlights.push('Coastal & mountain national park scenic corridors included');
  }
  if (weatherPreferences.preferSunny) {
    weatherHighlights.push('High-sunlight driving hours prioritized');
  }

  return {
    status: 'success',
    tripTitle: `${startLocation} to ${endLocation} (${numDays} Days)`,
    startLocation,
    endLocation,
    days: numDays,
    googleMapsUrl,
    embedUrl,
    weatherAnalysis: {
      summary: `AI analyzed radar & climate factors along the ${startLocation} to ${endLocation} corridor. Excellent driving conditions projected with negligible storm risk.`,
      averageTemp: '70°F',
      favorableDrivingScore: '96%',
      weatherHighlights
    },
    metrics: {
      estimatedMiles: `${numDays * 220} - ${numDays * 290} mi`,
      dailyPace: pace.charAt(0).toUpperCase() + pace.slice(1),
      elevationProfile: 'Rolling Hills & Vistas'
    },
    dailyItinerary
  };
}

/**
 * Call the backend tool or fallback gracefully if backend is unreachable
 */
export async function sendTripRequestToBackend(payload, endpointUrl = '/api/plan-trip') {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Backend returned HTTP status ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Ensure embedUrl exists
    if (!data.embedUrl && data.googleMapsUrl) {
      data.embedUrl = formatGoogleMapsEmbedUrl(data.googleMapsUrl, payload.startLocation, payload.endLocation);
    } else if (!data.embedUrl) {
      data.embedUrl = formatGoogleMapsEmbedUrl('', payload.startLocation, payload.endLocation);
    }

    return {
      success: true,
      source: 'backend',
      data
    };
  } catch (err) {
    return {
      success: false,
      source: 'fallback',
      error: err.message,
      // Provide simulated data so the user experience is never broken
      fallbackData: simulateTripPlan(payload)
    };
  }
}
