// Atmos Weather Dashboard — Open-Meteo geocoding and forecast APIs.
"use strict";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const LAST_CITY_KEY = "atmos_last_city";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusMessage = document.getElementById("status");
const weatherContent = document.getElementById("weather-content");
const welcomeState = document.getElementById("welcome-state");
const forecastList = document.getElementById("forecast-list");

const weatherDescriptions = {
  0: { label: "Clear sky", symbol: "☼" },
  1: { label: "Mainly clear", symbol: "☼" },
  2: { label: "Partly cloudy", symbol: "◐" },
  3: { label: "Overcast", symbol: "☁" },
  45: { label: "Fog", symbol: "≋" },
  48: { label: "Rime fog", symbol: "≋" },
  51: { label: "Light drizzle", symbol: "☂" },
  53: { label: "Drizzle", symbol: "☂" },
  55: { label: "Dense drizzle", symbol: "☂" },
  56: { label: "Freezing drizzle", symbol: "❄" },
  57: { label: "Heavy freezing drizzle", symbol: "❄" },
  61: { label: "Light rain", symbol: "☂" },
  63: { label: "Rain", symbol: "☂" },
  65: { label: "Heavy rain", symbol: "☂" },
  66: { label: "Freezing rain", symbol: "❄" },
  67: { label: "Heavy freezing rain", symbol: "❄" },
  71: { label: "Light snow", symbol: "❄" },
  73: { label: "Snow", symbol: "❄" },
  75: { label: "Heavy snow", symbol: "❄" },
  77: { label: "Snow grains", symbol: "❄" },
  80: { label: "Rain showers", symbol: "☂" },
  81: { label: "Showers", symbol: "☂" },
  82: { label: "Heavy showers", symbol: "☂" },
  85: { label: "Snow showers", symbol: "❄" },
  86: { label: "Heavy snow showers", symbol: "❄" },
  95: { label: "Thunderstorm", symbol: "ϟ" },
  96: { label: "Thunderstorm with hail", symbol: "ϟ" },
  99: { label: "Heavy thunderstorm with hail", symbol: "ϟ" }
};

function describeWeather(code) {
  return weatherDescriptions[code] || { label: "Conditions unavailable", symbol: "•" };
}

async function findCity(name) {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({
    name,
    count: "1",
    language: "en",
    format: "json"
  }).toString();

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("The city search service is not responding. Please try again.");
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling and try another city.");
  }

  const city = data.results[0];
  return {
    name: city.name,
    country: city.country || "",
    admin: city.admin1 || "",
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone || "auto"
  };
}

async function getWeather(latitude, longitude) {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "5",
    timezone: "auto"
  }).toString();

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load the weather forecast. Please try again.");
  }
  return response.json();
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.textContent = isLoading ? "Loading..." : "Search ↗";
  cityInput.disabled = isLoading;
}

function formatNumber(value, digits = 0) {
  return Number.isFinite(value) ? Number(value).toFixed(digits) : "—";
}

function renderCurrentWeather(city, weather) {
  const current = weather.current;
  const description = describeWeather(current.weather_code);
  const area = [city.admin, city.country].filter(Boolean).join(", ");

  document.getElementById("location-name").textContent = area
    ? `${city.name}, ${area}`
    : city.name;

  const date = new Date(`${current.time}`);
  document.getElementById("local-date").textContent = Number.isNaN(date.getTime())
    ? "Current local conditions"
    : date.toLocaleString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit"
      });

  document.getElementById("current-symbol").textContent = description.symbol;
  document.getElementById("current-condition").textContent = description.label;
  document.getElementById("current-temperature").textContent = formatNumber(current.temperature_2m);
  document.getElementById("feels-like").textContent = formatNumber(current.apparent_temperature);
  document.getElementById("wind-speed").textContent = formatNumber(current.wind_speed_10m);
  document.getElementById("humidity").textContent = formatNumber(current.relative_humidity_2m);
  document.getElementById("precipitation").textContent = formatNumber(current.precipitation, 1);
}

function renderForecast(weather) {
  forecastList.replaceChildren();

  const daily = weather.daily;
  daily.time.forEach((dateString, index) => {
    const description = describeWeather(daily.weather_code[index]);
    const date = new Date(`${dateString}T12:00:00`);
    const dayLabel = index === 0
      ? "Today"
      : date.toLocaleDateString(undefined, { weekday: "short" });

    const card = document.createElement("article");
    card.className = "forecast-card";

    const day = document.createElement("p");
    day.className = "forecast-day";
    day.textContent = dayLabel;

    const symbol = document.createElement("div");
    symbol.className = "forecast-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = description.symbol;

    const condition = document.createElement("p");
    condition.className = "forecast-condition";
    condition.textContent = description.label;

    const temperatures = document.createElement("div");
    temperatures.className = "forecast-temperatures";

    const high = document.createElement("span");
    high.className = "forecast-high";
    high.textContent = `${formatNumber(daily.temperature_2m_max[index])}°`;

    const low = document.createElement("span");
    low.className = "forecast-low";
    low.textContent = `${formatNumber(daily.temperature_2m_min[index])}°`;

    temperatures.append(high, low);
    card.append(day, symbol, condition, temperatures);
    forecastList.append(card);
  });
}

async function searchWeather(cityName) {
  const trimmedName = cityName.trim();
  if (!trimmedName) {
    setStatus("Please enter a city name before searching.", true);
    cityInput.focus();
    return;
  }

  setLoading(true);
  setStatus(`Looking up weather for ${trimmedName}...`);
  weatherContent.hidden = true;
  welcomeState.hidden = true;

  try {
    const city = await findCity(trimmedName);
    const weather = await getWeather(city.latitude, city.longitude);

    if (!weather.current || !weather.daily || !Array.isArray(weather.daily.time)) {
      throw new Error("Weather data is incomplete. Please search again.");
    }

    renderCurrentWeather(city, weather);
    renderForecast(weather);
    weatherContent.hidden = false;
    welcomeState.hidden = true;
    setStatus(`Weather updated for ${city.name}.`);
    cityInput.value = city.name;

    try {
      localStorage.setItem(LAST_CITY_KEY, city.name);
    } catch (storageError) {
      // The dashboard remains usable if browser storage is unavailable.
    }
  } catch (error) {
    weatherContent.hidden = true;
    welcomeState.hidden = false;
    setStatus(
      error instanceof TypeError
        ? "Network problem. Check your internet connection and try again."
        : error.message || "Something went wrong. Please try again.",
      true
    );
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

document.querySelectorAll("[data-city]").forEach((button) => {
  button.addEventListener("click", () => {
    const city = button.dataset.city;
    cityInput.value = city;
    searchWeather(city);
  });
});

document.getElementById("year").textContent = String(new Date().getFullYear());

let lastCity = "";
try {
  lastCity = localStorage.getItem(LAST_CITY_KEY) || "";
} catch (storageError) {
  lastCity = "";
}

if (lastCity) {
  cityInput.value = lastCity;
  searchWeather(lastCity);
}
