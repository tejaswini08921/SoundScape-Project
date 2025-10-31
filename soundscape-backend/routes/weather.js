const express = require('express');
const router = express.Router();
const axios = require('axios');

const WEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Mood mapping based on weather conditions
const weatherToMood = {
  'Clear': 'happy',
  'Clouds': 'focus',
  'Rain': 'chill',
  'Drizzle': 'chill',
  'Thunderstorm': 'sad',
  'Snow': 'cozy',
  'Mist': 'focus',
  'Fog': 'focus'
};

router.get('/current', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: WEATHER_API_KEY,
        units: 'metric'
      }
    });

    const weatherData = response.data;
    const mainWeather = weatherData.weather[0].main;
    const mood = weatherToMood[mainWeather] || 'chill';

    res.json({
      temperature: Math.round(weatherData.main.temp),
      condition: mainWeather,
      description: weatherData.weather[0].description,
      location: weatherData.name,
      mood: mood
    });
  } catch (error) {
    console.error('Weather API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

module.exports = router;