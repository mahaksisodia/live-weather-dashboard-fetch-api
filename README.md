# Project 04 — Live Weather Dashboard with Fetch API

A responsive weather dashboard built with semantic HTML5, CSS3, and vanilla JavaScript. It uses the free Open-Meteo Geocoding and Forecast APIs and does not require an API key.

## Features
- Search for a city and retrieve its coordinates with the Open-Meteo Geocoding API
- Fetch current conditions and a five-day forecast using `fetch()` and `async/await`
- Current temperature, feels-like temperature, weather condition, wind speed, humidity, and precipitation
- Five forecast cards with daily high and low temperatures
- Weather-code mapping to readable condition labels and visual symbols
- Dynamic DOM rendering using `textContent`
- Empty-input validation and clear City not found / network / API error messages
- Loading status and disabled search button while requests are running
- Remembers the last searched city in LocalStorage
- Responsive layout for desktop and mobile
- No API key or build tools required

## Project structure
```text
live-weather-dashboard-fetch-api/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## Run locally
1. Extract the ZIP file.
2. Open the extracted folder in VS Code.
3. Open `index.html` using the Live Server extension.
4. Search for a city such as Pune, London, or Tokyo.
5. Refresh the page to verify that the last searched city is restored.

## API endpoints
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

The app checks `response.ok` before parsing JSON and uses `URLSearchParams` to safely encode the city query and API parameters.

## Test before submission
- [ ] A valid city shows current weather and five forecast days
- [ ] Empty input shows a validation message
- [ ] An unknown city shows a City not found message
- [ ] Loading state appears and the search button is disabled during requests
- [ ] Network/API failures show a friendly error message
- [ ] User-visible data is rendered with `textContent`
- [ ] Last searched city is restored after page reload
- [ ] Layout works on a mobile screen

## What to submit
The Project 04 guide asks for:
1. A link to the live app
2. A link to the source code
3. A short note on how errors are handled

Deploy the static project with GitHub Pages after pushing it to GitHub. Weather data is provided by Open-Meteo. API availability depends on your internet connection and the provider's service.
