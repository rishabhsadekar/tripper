# Tripper

AI power road trip generator

## Features

Takes into account many things:

- Weather
- Hotels
- Gas
- Restaurants

## How to run

Fill in `.env` file following `.env.example` then run:

```
npm install
pip install -r requirements.txt
npm run dev
npm run backend
```

## Example IO

Input:
```
Leaving from: Houston, TX
Destination: San Francisco, CA
Want to see: Cool geological formations
Car used: Minivan
People: 5
Allergies: None
```

Output:
```json
{
  "start": "Houston, TX",
  "end": "San Francisco, CA",
  "stops": [
    "Fort Stockton, TX",
    "Carlsbad, NM",
    "Albuquerque, NM",
    "Holbrook, AZ",
    "Tusayan, AZ",
    "Las Vegas, NV",
    "Bakersfield, CA"
  ],
  "distance": 2180.2,
  "time": 36.14,
  "link": "https://google.com/maps/dir/?api=1&origin=29.7589382,-95.3676974&destination=37.7879363,-122.4075201&travelmode=driving&waypoints=30.891901,-102.883662|32.4257456,-104.237612|35.0841034,-106.650985|34.9037105,-110.1593261|36.057807,-112.128156|36.1674263,-115.1484131|35.3738712,-119.019463",
  "gas_stops": [
    {
      "location": "Sonora, TX",
      "approximate_mileage": 220
    },
    {
      "location": "Carlsbad, NM",
      "approximate_mileage": 450
    },
    {
      "location": "Santa Rosa, NM",
      "approximate_mileage": 680
    },
    {
      "location": "Gallup, NM",
      "approximate_mileage": 910
    },
    {
      "location": "Flagstaff, AZ",
      "approximate_mileage": 1150
    },
    {
      "location": "St. George, UT",
      "approximate_mileage": 1400
    },
    {
      "location": "Barstow, CA",
      "approximate_mileage": 1700
    },
    {
      "location": "Coalinga, CA",
      "approximate_mileage": 1950
    }
  ],
  "hotels": [
    {
      "stop": "Carlsbad, NM",
      "hotel": "Trinity Hotel & Restaurant",
      "budget": "Moderate"
    },
    {
      "stop": "Albuquerque, NM",
      "hotel": "Hotel Albuquerque at Old Town",
      "budget": "Moderate"
    },
    {
      "stop": "Holbrook, AZ",
      "hotel": "Best Western Arizonian Inn",
      "budget": "Budget"
    },
    {
      "stop": "Tusayan, AZ",
      "hotel": "The Grand Hotel at the Grand Canyon",
      "budget": "Moderate to High"
    },
    {
      "stop": "Las Vegas, NV",
      "hotel": "The Venetian Resort",
      "budget": "Moderate"
    },
    {
      "stop": "Bakersfield, CA",
      "hotel": "Homewood Suites by Hilton Bakersfield",
      "budget": "Moderate"
    }
  ],
  "restaurants": [
    {
      "stop": "Carlsbad, NM",
      "restaurant": "The Trinity Restaurant",
      "cuisine": "American/Steakhouse",
      "budget": "Moderate"
    },
    {
      "stop": "Albuquerque, NM",
      "restaurant": "Sadie's of New Mexico",
      "cuisine": "New Mexican",
      "budget": "Moderate"
    },
    {
      "stop": "Holbrook, AZ",
      "restaurant": "Butterfield's Steakhouse",
      "cuisine": "Steakhouse",
      "budget": "Budget"
    },
    {
      "stop": "Tusayan, AZ",
      "restaurant": "We Cook Pizza and Pasta",
      "cuisine": "Pizza/Italian",
      "budget": "Moderate"
    },
    {
      "stop": "Las Vegas, NV",
      "restaurant": "Bacchanal Buffet",
      "cuisine": "Buffet",
      "budget": "High"
    },
    {
      "stop": "Bakersfield, CA",
      "restaurant": "Wool Growers Restaurant",
      "cuisine": "Basque",
      "budget": "Moderate"
    }
  ]
}
```