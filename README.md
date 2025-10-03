## Weather REST API (Node.js + Express)

A minimal Weather API using Express that fetches data from OpenWeatherMap.

### Setup

1. Create `.env` in project root:

```
PORT=3000
OPENWEATHER_API_KEY=your_openweather_api_key_here
OPENWEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
```

2. Install dependencies and run:

```
npm install
npm run dev
```

### Endpoints

- GET `/weather/:city`
  - Returns: `{ city, temperatureC, condition, requestedAt }`
- GET `/forecast/:city`
  - Returns: `{ city, forecast: [{ date, temperatureC, condition }] }`

### Testing

```
npm test
```

### Notes

- Uses metric units (°C).
- Returns 404 for unknown city, 400 for invalid requests.
