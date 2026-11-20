/**
 * Talks to the Tripper API (backend/server.py).
 * A planned trip looks like:
 * { start, end, stops, distance, time, link, gas_stops, hotels, restaurants, summary }
 */

const PLAN_TIMEOUT_MS = 180000;

export function formatGoogleMapsEmbedUrl(rawUrl, start = '', end = '') {
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
      if (parsed.searchParams.get('output') === 'embed' || rawUrl.includes('/maps/embed')) {
        return rawUrl;
      }
      const origin = parsed.searchParams.get('origin');
      const destination = parsed.searchParams.get('destination');
      const waypoints = parsed.searchParams.get('waypoints');
      if (origin && destination) {
        const stops = waypoints ? waypoints.split('|').filter(Boolean) : [];
        stops.push(destination);
        const daddr = stops.map((stop) => encodeURIComponent(stop)).join('+to:');
        return `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${daddr}&output=embed`;
      }
    } catch {
      // Fall through to a start/end embed.
    }
  }

  if (start && end) {
    return `https://maps.google.com/maps?saddr=${encodeURIComponent(start)}&daddr=${encodeURIComponent(end)}&output=embed`;
  }
  return 'https://maps.google.com/maps?q=United+States&output=embed';
}

function errorMessage(body, status) {
  const detail = body && (body.detail ?? body.message);
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || JSON.stringify(item)).join('; ');
  }
  return `Backend returned HTTP ${status}`;
}

export async function sendTripRequestToBackend(payload, endpointUrl = '/api/plan-trip') {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PLAN_TIMEOUT_MS);

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let body = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (!response.ok) {
      throw new Error(errorMessage(body, response.status));
    }

    const data = body && typeof body === 'object' ? body : {};
    data.embedUrl = formatGoogleMapsEmbedUrl(data.link, data.start || payload.start, data.end || payload.end);
    return { success: true, data };
  } catch (err) {
    const message = err.name === 'AbortError'
      ? 'The planner took too long. Try again.'
      : (err.message || 'Could not reach the backend');
    return { success: false, error: message };
  } finally {
    clearTimeout(timeoutId);
  }
}
