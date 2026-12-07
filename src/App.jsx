
import { useState, useEffect } from "react";
import "./App.css";

function getWeatherCondition(code) {

  if (code === 0) {
    return "Sunny";
  }

  if (code === 1 || code === 2) {
    return "Partly Cloudy";
  }

  if (code === 3) {
    return "Cloudy";
  }

  if (code >= 45 && code <= 48) {
    return "Foggy";
  }

  if (code >= 51 && code <= 67) {
    return "Drizzle / Rain";
  }

  if (code >= 71 && code <= 77) {
    return "Snow";
  }

  if (code >= 80 && code <= 82) {
    return "Rain Showers";
  }

  if (code >= 95) {
    return "Thunderstorm";
  }

  return "Unknown";
}

function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code >= 95) return "⛈️";
  return "🌍";
}

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function getWeather(cityName) {
    try {
      setLoading(true);
      setError("");
      setWeather(null);

      // Step 1: Find city coordinates
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("Unable to find city.");
      }

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Please try another city.");
      }

      const latitude = geoData.results[0].latitude;
      const longitude = geoData.results[0].longitude;
      const cityNameResult = geoData.results[0].name;

      // Step 2: Get weather information     
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );

      if (!weatherResponse.ok) {
        throw new Error("Unable to get weather information.");
      }

      const weatherData = await weatherResponse.json();

      // Step 3: Store weather information      
      setWeather({
        city: cityNameResult,
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: weatherData.current.wind_speed_10m,
        weatherCode: weatherData.current.weather_code
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load Pune weather when the app first opens
  useEffect(() => {
    getWeather("Pune");
  }, []);

  function handleSearch(e) {
    e.preventDefault();

    if (city.trim() === "") {
      setError("Please enter a city name.");
      return;
    }

    getWeather(city.trim());
  }

  return (
    <div className="app">
      <div className="weather-card">

        <h1>Weather Forecast App</h1>
        <p>Check your city's weather</p>

        <form className="search-box" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        {loading && (
          <div className="loading">
            <p>Getting weather information...</p>
            <p>Please wait...</p>
          </div>
        )}

        {error && <p className="error">{error}</p>}

        {weather && !loading && (
          <div className="weather-info">
            <h2>{weather.city}</h2>
          
            <div className="weather-icon">
              {getWeatherIcon(weather.weatherCode)}
            </div>
          
            <h1>{weather.temperature}°C</h1>
          
            <p className="condition">
              {getWeatherCondition(weather.weatherCode)}
            </p>
          
            <div className="details">
              <div className="detail-card">
                <span>💧</span>
                <h3>{weather.humidity}%</h3>
                <p>Humidity</p>
              </div>
          
              <div className="detail-card">
                <span>💨</span>
                <h3>{weather.windSpeed} km/h</h3>
                <p>Wind Speed</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
