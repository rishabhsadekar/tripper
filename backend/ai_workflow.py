import os, re, json, time, requests
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types, errors

# Load GEMINI_API_KEY and ORS_API_KEY from the project .env.
# Existing shell variables are left alone.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
# Force plain JSON text output (avoids MALFORMED_FUNCTION_CALL)
config = types.GenerateContentConfig(response_mime_type="application/json")
CHAT_MODEL = "gemini-3.5-flash-lite"
print("Client created.")


def build_prompt(prompt, history):
    parts = [prompt]
    for h in history:
        parts.append(f"\nTool call: {json.dumps({'tool': h['tool'], 'args': h['args']})}"
                     f"\nTool result: {json.dumps(h['result'])}")
    if history:
        parts.append("\nCall another tool if you need one, or answer now.")
    return "\n".join(parts)


def call_model(prompt, retries=4):
    """Call Gemini with exponential backoff on server errors and retry on empty output."""
    for attempt in range(retries + 1):
        try:
            resp = client.models.generate_content(
                model=CHAT_MODEL, contents=prompt, config=config)
        except errors.ServerError as e:  # 5xx, e.g. 503 overloaded
            wait = 2 ** attempt
            print(f"  (server error {e.code}, retrying in {wait}s)")
            time.sleep(wait)
            continue
        text = resp.text  # safe accessor; None if there are no text parts
        if text and text.strip():
            return text
        reason = resp.candidates[0].finish_reason if resp.candidates else "no candidates"
        print(f"  (empty response, finish_reason={reason}, retry {attempt + 1})")
    raise RuntimeError("model returned no usable output after retries")


def dispatch(request):
    name = request.get("tool")
    if name not in TOOLS:
        raise ValueError(f"refused: {name!r} is not an allowed tool")

    args = request.get("args", {})

    # If args is a dictionary, unpack it as keyword arguments
    if isinstance(args, dict):
        return TOOLS[name](**args)

    return TOOLS[name](args)


def extract_json(text):
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```\s*$", "", text).strip()
    starts = [i for i in (text.find("{"), text.find("[")) if i != -1]
    if starts:
        text = text[min(starts):]
    try:
        value, _ = json.JSONDecoder().raw_decode(text)
        return value
    except ValueError as e:
        raise ValueError(f"no parseable JSON ({e}); starts with {text[:60]!r}")


CALLS = 0


def agent(question, max_steps=20, remember=True, verbose=True):
    """Returns (answer, history). history holds every call and every result."""
    global CALLS
    history = []
    for step in range(max_steps):
        CALLS += 1

        # If the model's output can't be parsed, feed that back instead of crashing
        try:
            request = extract_json(call_model(build_prompt(question, history if remember else [])))
        except (ValueError, RuntimeError) as e:
            history.append({"tool": "invalid_response", "args": {},
                            "result": {"error": f"Your last reply was not valid JSON: {e}. "
                                                "Reply with ONLY the JSON format described."}})
            if verbose:
                print(f"  {step:2d}  (unparseable model output) {e}")
            continue

        if not isinstance(request, dict):
            history.append({"tool": "invalid_response", "args": {},
                            "result": {"error": "Reply must be a single JSON object."}})
            continue

        # Accept real null, "null", or "None" as "no tool, here is the answer"
        if request.get("tool") in (None, "null", "None"):
            return request.get("answer", "(no answer given)"), history

        try:
            result = dispatch(request)
        except (ValueError, TypeError, requests.RequestException) as e:
            result = {"error": f"{type(e).__name__}: {e}"}
        history.append({"tool": request["tool"], "args": request.get("args", {}),
                        "result": result})
        if verbose:
            print(f"  {step:2d}  {request}  {result}")
    return f"STOPPED: hit the {max_steps}-step cap", history


CITY_DATA = {
    # population = 2020 Census; income/home value/climate = rounded approximations
    "New York, NY": dict(state="NY", population=8804190, area_sq_mi=302, lat=40.71, lon=-74.01, elevation_ft=33, timezone="America/New_York", founded=1624, avg_july_high_f=85, avg_jan_low_f=27, annual_precip_in=47, median_household_income=70000, median_home_value=690000),
    "Los Angeles, CA": dict(state="CA", population=3898747, area_sq_mi=469, lat=34.05, lon=-118.24, elevation_ft=305, timezone="America/Los_Angeles", founded=1781, avg_july_high_f=84, avg_jan_low_f=48, annual_precip_in=14, median_household_income=70000, median_home_value=950000),
    "Chicago, IL": dict(state="IL", population=2746388, area_sq_mi=234, lat=41.88, lon=-87.63, elevation_ft=594, timezone="America/Chicago", founded=1833, avg_july_high_f=84, avg_jan_low_f=20, annual_precip_in=37, median_household_income=68000, median_home_value=300000),
    "Houston, TX": dict(state="TX", population=2304580, area_sq_mi=640, lat=29.76, lon=-95.37, elevation_ft=80, timezone="America/Chicago", founded=1837, avg_july_high_f=94, avg_jan_low_f=44, annual_precip_in=50, median_household_income=60000, median_home_value=250000),
    "Phoenix, AZ": dict(state="AZ", population=1608139, area_sq_mi=518, lat=33.45, lon=-112.07, elevation_ft=1086, timezone="America/Phoenix", founded=1868, avg_july_high_f=106, avg_jan_low_f=45, annual_precip_in=8, median_household_income=72000, median_home_value=400000),
    "Philadelphia, PA": dict(state="PA", population=1603797, area_sq_mi=135, lat=39.95, lon=-75.17, elevation_ft=40, timezone="America/New_York", founded=1682, avg_july_high_f=87, avg_jan_low_f=26, annual_precip_in=42, median_household_income=52000, median_home_value=230000),
    "San Antonio, TX": dict(state="TX", population=1434625, area_sq_mi=498, lat=29.42, lon=-98.49, elevation_ft=650, timezone="America/Chicago", founded=1718, avg_july_high_f=96, avg_jan_low_f=41, annual_precip_in=32, median_household_income=58000, median_home_value=230000),
    "San Diego, CA": dict(state="CA", population=1386932, area_sq_mi=372, lat=32.72, lon=-117.16, elevation_ft=62, timezone="America/Los_Angeles", founded=1769, avg_july_high_f=76, avg_jan_low_f=49, annual_precip_in=10, median_household_income=95000, median_home_value=850000),
    "Dallas, TX": dict(state="TX", population=1304379, area_sq_mi=340, lat=32.78, lon=-96.80, elevation_ft=430, timezone="America/Chicago", founded=1841, avg_july_high_f=96, avg_jan_low_f=37, annual_precip_in=40, median_household_income=63000, median_home_value=290000),
    "Austin, TX": dict(state="TX", population=961855, area_sq_mi=326, lat=30.27, lon=-97.74, elevation_ft=489, timezone="America/Chicago", founded=1839, avg_july_high_f=97, avg_jan_low_f=41, annual_precip_in=34, median_household_income=80000, median_home_value=450000),
    "San Francisco, CA": dict(state="CA", population=873965, area_sq_mi=47, lat=37.77, lon=-122.42, elevation_ft=52, timezone="America/Los_Angeles", founded=1776, avg_july_high_f=71, avg_jan_low_f=46, annual_precip_in=24, median_household_income=126000, median_home_value=1200000),
    "Seattle, WA": dict(state="WA", population=737015, area_sq_mi=84, lat=47.61, lon=-122.33, elevation_ft=175, timezone="America/Los_Angeles", founded=1851, avg_july_high_f=77, avg_jan_low_f=37, annual_precip_in=39, median_household_income=105000, median_home_value=850000),
    "Denver, CO": dict(state="CO", population=715522, area_sq_mi=155, lat=39.74, lon=-104.99, elevation_ft=5280, timezone="America/Denver", founded=1858, avg_july_high_f=89, avg_jan_low_f=18, annual_precip_in=15, median_household_income=78000, median_home_value=560000),
    "Portland, OR": dict(state="OR", population=652503, area_sq_mi=145, lat=45.52, lon=-122.68, elevation_ft=50, timezone="America/Los_Angeles", founded=1845, avg_july_high_f=81, avg_jan_low_f=37, annual_precip_in=36, median_household_income=78000, median_home_value=540000),
    "Las Vegas, NV": dict(state="NV", population=641903, area_sq_mi=141, lat=36.17, lon=-115.14, elevation_ft=2000, timezone="America/Los_Angeles", founded=1905, avg_july_high_f=104, avg_jan_low_f=39, annual_precip_in=4, median_household_income=62000, median_home_value=400000),
    "Boston, MA": dict(state="MA", population=675647, area_sq_mi=48, lat=42.36, lon=-71.06, elevation_ft=20, timezone="America/New_York", founded=1630, avg_july_high_f=82, avg_jan_low_f=24, annual_precip_in=44, median_household_income=81000, median_home_value=650000),
    "Atlanta, GA": dict(state="GA", population=498715, area_sq_mi=136, lat=33.75, lon=-84.39, elevation_ft=1050, timezone="America/New_York", founded=1837, avg_july_high_f=89, avg_jan_low_f=33, annual_precip_in=50, median_household_income=70000, median_home_value=380000),
    "Miami, FL": dict(state="FL", population=442241, area_sq_mi=56, lat=25.76, lon=-80.19, elevation_ft=6, timezone="America/New_York", founded=1896, avg_july_high_f=90, avg_jan_low_f=60, annual_precip_in=62, median_household_income=47000, median_home_value=450000),
    "Minneapolis, MN": dict(state="MN", population=429954, area_sq_mi=58, lat=44.98, lon=-93.27, elevation_ft=830, timezone="America/Chicago", founded=1867, avg_july_high_f=83, avg_jan_low_f=9, annual_precip_in=31, median_household_income=70000, median_home_value=300000),
    "New Orleans, LA": dict(state="LA", population=383997, area_sq_mi=169, lat=29.95, lon=-90.07, elevation_ft=3, timezone="America/Chicago", founded=1718, avg_july_high_f=91, avg_jan_low_f=43, annual_precip_in=62, median_household_income=45000, median_home_value=270000),
    "College Station, TX": dict(state="TX", population=120511, area_sq_mi=51, lat=30.63, lon=-96.33, elevation_ft=330, timezone="America/Chicago", founded=1938, avg_july_high_f=94, avg_jan_low_f=40, annual_precip_in=40, median_household_income=45000, median_home_value=300000),
}


def lookup_city(city, field=None):
    """Look up a city (case-insensitive). Optionally return a single field."""
    key = next((k for k in CITY_DATA if k.lower() == city.strip().lower()), None)
    if key is None:
        # Allow "Houston" to match "Houston, TX" by dropping the ", ST" suffix
        key = next((k for k in CITY_DATA if k.lower()[:-4] == city.strip().lower()), None)
        if key is None:
            return {"error": f"unknown city: {city}"}
    data = CITY_DATA[key]
    if field is None:
        return data
    if field not in data:
        return {"error": f"unknown field: {field}", "available_fields": list(data)}
    return {field: data[field]}


NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
NOMINATIM_HEADERS = {"User-Agent": "Roadtripper-CSCE289"}


def get_lat_lon_from_city(city_name):
    """
    Uses OpenStreetMap's Nominatim API to convert a city name into latitude and longitude.
    """
    params = {"q": city_name, "format": "json", "limit": 1}

    response = requests.get(NOMINATIM_URL, headers=NOMINATIM_HEADERS, params=params)
    response.raise_for_status()
    time.sleep(1.1)  # Nominatim's usage policy allows about 1 request/second
    results = response.json()

    if not results:
        raise ValueError(f"Could not find coordinates for city: {city_name}")

    return float(results[0]["lat"]), float(results[0]["lon"])


def get_forecast(city_name, days=1):
    """
    Fetches the forecast and returns one summary per day.
    """
    lat, lon = get_lat_lon_from_city(city_name)
    headers = {
        "User-Agent": "Roadtripper-CSCE289",
        "Accept": "application/geo+json"
    }

    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    response = requests.get(points_url, headers=headers)
    response.raise_for_status()

    forecast_url = response.json()["properties"]["forecast"]
    forecast_response = requests.get(forecast_url, headers=headers)
    forecast_response.raise_for_status()

    periods = forecast_response.json()["properties"]["periods"]

    # Group periods into days (Daytime + Nighttime)
    daily_summaries = []
    i = 0
    while i < len(periods) and len(daily_summaries) < days:
        day_period = periods[i]

        # Check if the first period is a nighttime period (e.g., if pulled late at night)
        if "Night" in day_period["name"] and i == 0:
            day_name = day_period["name"]
            temp_str = f"Low {day_period['temperature']}°{day_period['temperatureUnit']}"
            desc = day_period['shortForecast']
            daily_summaries.append(f"{day_name}: {temp_str} - {desc}")
            i += 1
            continue

        # Normal flow: Pair Day and Night
        day_name = day_period["name"].replace("Night", "").strip()
        day_temp = f"High {day_period['temperature']}°"
        day_desc = day_period['shortForecast']

        night_temp = ""
        night_desc = ""

        # Look ahead for the matching night period
        if i + 1 < len(periods) and "Night" in periods[i + 1]["name"]:
            night_period = periods[i + 1]
            night_temp = f"Low {night_period['temperature']}°"
            night_desc = night_period['shortForecast']
            i += 2
        else:
            i += 1

        line = f"{{day_name: {day_name}, day: {day_temp}, day_desc: {day_desc}, night: {night_temp}, night_desc: {night_desc}}}"
        daily_summaries.append(line)

    return daily_summaries


def text_forecast(city, days):
    forecast_lines = get_forecast(city, days)
    for line in forecast_lines:
        print(line)


ORS_API_KEY = os.environ["ORS_API_KEY"]
HEADERS = {"Authorization": ORS_API_KEY, "Content-Type": "application/json"}

# Assemble API URLs piece by piece
BASE_URL = "https://api.heigit.org/openrouteservice"
DIRECTIONS_URL = BASE_URL + "/v2/directions/driving-car/geojson"


def geocode(query: str) -> list[float]:
    """Geocode with Nominatim (better with points of interest than ORS's geocoder)
    and check that the result is in the state named in the query."""
    params = {"q": query, "format": "json", "limit": 1,
              "countrycodes": "us", "addressdetails": 1}
    response = requests.get(NOMINATIM_URL, headers=NOMINATIM_HEADERS, params=params)
    response.raise_for_status()
    time.sleep(1.1)  # Nominatim's usage policy allows about 1 request/second
    results = response.json()

    if not results:
        raise ValueError(f"No coordinates found for: {query}")

    top = results[0]
    m = re.search(r",\s*([A-Z]{2})\s*$", query.strip())
    iso = top.get("address", {}).get("ISO3166-2-lvl4")  # e.g. "US-AZ"
    if m and iso and iso != f"US-{m.group(1)}":
        raise ValueError(f"'{query}' geocoded to {top['display_name']}, "
                         f"which is not in {m.group(1)}. Try a more specific name.")

    return [float(top["lon"]), float(top["lat"])]  # [lon, lat]


def build_map_links(coords_list: list[list[float]]) -> str:
    lat_lon_strings = [f"{lat},{lon}" for lon, lat in coords_list]

    origin = lat_lon_strings[0]
    destination = lat_lon_strings[-1]
    middle_stops = lat_lon_strings[1:-1]

    gmaps_base = "https://" + "google.com" + "/maps/dir/" + "?api=1"
    gmaps_url = f"{gmaps_base}&origin={origin}&destination={destination}&travelmode=driving"

    if middle_stops:
        waypoints_param = "|".join(middle_stops)
        gmaps_url += f"&waypoints={waypoints_param}"

    return gmaps_url


def get_route(stops: list[str]) -> dict:
    # The model sometimes sends a single string instead of a list
    if isinstance(stops, str):
        stops = [s.strip() for s in stops.split(";") if s.strip()]
    if len(stops) < 2:
        raise ValueError("Please provide at least two stops (start and destination).")

    # Geocode every stop in order
    coords_list = [geocode(stop) for stop in stops]

    payload = {"coordinates": coords_list}
    response = requests.post(DIRECTIONS_URL, json=payload, headers=HEADERS)

    if not response.ok:
        # Return a short, useful error to the model instead of crashing
        try:
            msg = response.json()["error"]["message"]
        except Exception:
            msg = response.text[:200]
        m = re.search(r"coordinate (\d+)", msg)
        if m and int(m.group(1)) < len(stops):
            bad = stops[int(m.group(1))]
            msg = (f"stop '{bad}' is not near a road. Replace it with a town or "
                   f"village on a main road nearby (e.g. 'Tusayan, AZ').")
        return {"error": f"routing failed ({response.status_code}): {msg}", "stops": stops}

    data = response.json()
    summary = data["features"][0]["properties"]["summary"]
    link = build_map_links(coords_list)

    return {
        "stops": list(stops),
        "distance_miles": round(summary["distance"] * 0.000621371, 2),
        "duration_minutes": round(summary["duration"] / 60, 1),
        "link": link
    }


TOOLS = {"lookup_city": lookup_city,
         "get_forecast": get_forecast,
         "get_route": get_route}


SYSTEM_PROMPT = """
You are a part of a system that generates interesting road trips for users while
following their requirements exactly.

You must take into account the weather along the route, make sure the car will
be able to make it to the destination along the specified gas stops, ensure
there is adequate lodging at each stop, and ensure there is adequate and
appropriate food while accommodating dietary restrictions specified.

You must plan out these main items:
- Hotels based on budget
- Restaurants based on budget and nutrition information
- Gas stops based on estimated mileage
- Interesting stops along the route

Assumptions and rules:
- A minivan has a range of about 350 miles per tank. Plan a gas stop at least
  every 300 miles.
- You have no tools for hotels, restaurants, or gas stations. Suggest well-known
  options from your own knowledge and do not claim they are verified.
- Include at least 3 stops that match the user's stated interest.
- Stops passed to get_route must be towns, villages, or visitor-center addresses
  that sit on a road, written with city and state. National parks and monuments
  geocode to the middle of the park, which is often off-road. Use a gateway town
  instead (e.g. "Tusayan, AZ" for the Grand Canyon, "Carlsbad, NM" for
  Carlsbad Caverns).
- If a stop fails, replace it with a nearby town that keeps the same attraction
  accessible. Do not drop the attraction.
- Houston to San Francisco is roughly 1,900-2,000 driving miles. A sensible trip
  with detours is under 3,000 miles. If get_route returns a distance far above
  that, a stop was probably geocoded to the wrong place: rename it and retry.
- The routing service rejects routes over about 3,500 miles.
- You must not attempt to add more than 7 stops along the route. google maps will
  fail to produce a route that covers more than that, so if it is a long trip,
  make sure to space them out enough.
- summary is required. overview is 2 or 3 sentences about the whole trip.
  places lists the start, every stop, and the destination, in driving order.
  For each place, city is the place name, see is what to look at there, and
  why explains why that place was added to this trip.
- you must add all stops into the google maps link. this means you are required
  to call the get_route tool

Final deliverables include:
- A GPS route with all stops added as a stop along the route
- A summary of the whole trip. For the start, every stop, and the destination,
  say what to see there and why that place was added.

You have access to these tools:

  lookup_city(city)
      Returns the most interesting facts about the specified city.
      You can select which fields you want
      Available fields: state, population, area_sq_mi, lat, lon, elevation_ft,
          timezone, founded, avg_july_high_f, avg_jan_low_f, annual_precip_in,
          median_household_income, median_home_value
      Available cities: New York, Los Angeles, Chicago, Houston, Phoenix, Philadelphia,
          San Antonio, San Diego, Dallas, Austin, San Francisco, Seattle, Denver,
          Portland, Las Vegas, Boston, Atlanta, Miami, Minneapolis, New Orleans,
          College Station
  get_forecast(city_name, days=5)
      Returns the weather forecast for a specific city for the next number of days
  get_route(stops)
      stops is a list of strings. Each stop must be a specific, geocodable place
      name that includes city and state and is reachable by road.
      Returns an object containing 4 attributes: stops, distance_miles, duration_minutes, link
      stops - the list of stops along the route
      distance_miles - the number of miles to drive along the route
      duration_minutes - the amount of time in minutes it is expected to take
      link - a google maps link to the route
      If it returns an error, fix the stop names and try again.

To use a tool, reply with ONLY this JSON and nothing else:
  {"tool": "<name>", "args": {...}}

If you can answer without a tool, or you already have everything you need,
reply with:
  {"tool": null, "answer": { answer dict }}

An example of the answer argument is as follows:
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
  ],
  "summary": {
    "overview": "A westbound drive from Houston to San Francisco built around geological landmarks, with caverns, petrified wood, and the Grand Canyon along the way.",
    "places": [
      {
        "city": "Houston, TX",
        "see": "The Gulf Coastal Plain, where the trip starts on flat sedimentary ground.",
        "why": "This is the departure city."
      },
      {
        "city": "Fort Stockton, TX",
        "see": "Limestone hills and the edge of the Permian Basin.",
        "why": "A road-accessible look at West Texas geology on the way toward the caverns."
      },
      {
        "city": "Carlsbad, NM",
        "see": "Carlsbad Caverns, a limestone cave system.",
        "why": "The caverns are the first major geological stop that matches the request."
      },
      {
        "city": "Albuquerque, NM",
        "see": "The Sandia Mountains and the Rio Grande rift.",
        "why": "The rift valley is a clear geological break between the plains and the Colorado Plateau."
      },
      {
        "city": "Holbrook, AZ",
        "see": "Petrified Forest National Park.",
        "why": "The petrified logs are a roadside geological site on the route west."
      },
      {
        "city": "Tusayan, AZ",
        "see": "The Grand Canyon, from the South Rim gateway.",
        "why": "The canyon is the main geological destination, and Tusayan sits on a road at the park entrance."
      },
      {
        "city": "Las Vegas, NV",
        "see": "Red Rock Canyon.",
        "why": "The sandstone cliffs add another formation without leaving the driving route."
      },
      {
        "city": "Bakersfield, CA",
        "see": "The southern San Joaquin Valley and the nearby Temblor Range.",
        "why": "It is the last overnight before San Francisco, near the San Andreas fault system."
      },
      {
        "city": "San Francisco, CA",
        "see": "The hills of the San Francisco Bay, shaped by the fault zone.",
        "why": "This is the destination."
      }
    ]
  }
}

Below is the users requirements for the trip:
"""

config.system_instruction = SYSTEM_PROMPT


def plan_trip(start, end, want_to_see="", car="Minivan", people=4, allergies="None",
              max_steps=12, verbose=False):
    """Plan one road trip and return the result object.

    The object has start, end, stops, distance, time, link, gas_stops, hotels,
    restaurants, and summary. summary has an overview of the trip and a places
    list. Each place has city, see, and why.
    """
    origin = str(start).strip()
    destination = str(end).strip()
    if not origin or not destination:
        raise ValueError("start and end are required")

    requirements = "\n".join([
        f"Leaving from: {origin}",
        f"Destination: {destination}",
        f"Want to see: {str(want_to_see).strip() or 'Interesting stops along the route'}",
        f"Car used: {str(car).strip() or 'Minivan'}",
        f"People: {int(people)}",
        f"Allergies: {str(allergies).strip() or 'None'}",
    ])

    answer, _history = agent(requirements, max_steps=max_steps, verbose=verbose)
    if isinstance(answer, str):
        try:
            answer = json.loads(answer)
        except json.JSONDecodeError as exc:
            raise RuntimeError(answer) from exc
    if not isinstance(answer, dict):
        raise RuntimeError("planner did not return a trip")

    answer.setdefault("start", origin)
    answer.setdefault("end", destination)
    return answer


if __name__ == "__main__":
    sample = plan_trip(
        start="Houston, TX",
        end="San Francisco, CA",
        want_to_see="Cool geological formations",
        car="Minivan",
        people=5,
        allergies="None",
        verbose=True,
    )
    print()
    print("answer:", json.dumps(sample, indent=2))