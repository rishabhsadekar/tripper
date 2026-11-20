import React from 'react';
import { motion } from 'framer-motion';
import { motionVariants } from '../design-tokens';

function asList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function textFrom(item, keys) {
  if (item == null) return '';
  if (typeof item !== 'object') return String(item);
  for (const key of keys) {
    if (item[key]) return String(item[key]);
  }
  return '';
}

function Row({ index, title, detail }) {
  if (!title) return null;
  return (
    <div className="spine-row-minimal">
      <span className="spine-day-digit">{String(index + 1).padStart(2, '0')}</span>
      <div className="spine-info-minimal">
        <span className="spine-title-minimal">{title}</span>
        {detail ? <span className="spine-sub-minimal">{detail}</span> : null}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  const rows = React.Children.toArray(children).filter(Boolean);
  if (rows.length === 0) return null;
  return (
    <div className="plan-section">
      <span className="label-minimal">{title}</span>
      <div className="itinerary-spine-minimal">{rows}</div>
    </div>
  );
}

export default function ItineraryView({ trip }) {
  if (!trip) return null;

  const stops = asList(trip.stops);
  const gasStops = asList(trip.gas_stops);
  const hotels = asList(trip.hotels);
  const restaurants = asList(trip.restaurants);

  if (!stops.length && !gasStops.length && !hotels.length && !restaurants.length) {
    return null;
  }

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

      <div className="plan-sections">
        <Section title="STOPS">
          {stops.map((stop, index) => (
            <Row
              key={`stop-${index}`}
              index={index}
              title={textFrom(stop, ['name', 'stop', 'location'])}
            />
          ))}
        </Section>

        <Section title="GAS">
          {gasStops.map((stop, index) => {
            const miles = stop && typeof stop === 'object'
              ? (stop.approximate_mileage ?? stop.mileage ?? stop.miles)
              : null;
            return (
              <Row
                key={`gas-${index}`}
                index={index}
                title={textFrom(stop, ['location', 'name', 'stop'])}
                detail={miles != null && miles !== '' ? `~${miles} mi` : ''}
              />
            );
          })}
        </Section>

        <Section title="HOTELS">
          {hotels.map((hotel, index) => (
            <Row
              key={`hotel-${index}`}
              index={index}
              title={textFrom(hotel, ['hotel', 'name'])}
              detail={[textFrom(hotel, ['stop', 'location']), textFrom(hotel, ['budget'])].filter(Boolean).join(' · ')}
            />
          ))}
        </Section>

        <Section title="RESTAURANTS">
          {restaurants.map((place, index) => (
            <Row
              key={`food-${index}`}
              index={index}
              title={textFrom(place, ['restaurant', 'name'])}
              detail={[
                textFrom(place, ['cuisine']),
                textFrom(place, ['stop', 'location']),
                textFrom(place, ['budget']),
              ].filter(Boolean).join(' · ')}
            />
          ))}
        </Section>
      </div>
    </motion.div>
  );
}
