import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';
import axios from 'axios';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WEATHER_API_KEY = "d49769af304c6a20f24dec3b6c733e33";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/predict', async (req, res) => {
    const { N, P, K, ph, lat, lon } = req.body;

    let weather = {
      temperature: 25.5,
      humidity: 80,
      rainfall: 220
    };

    // Fetch real weather data using user's OpenWeather API key
    try {
      const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
        params: {
          lat,
          lon,
          appid: WEATHER_API_KEY,
          units: "metric"
        }
      });
      
      weather = {
        temperature: weatherRes.data.main.temp,
        humidity: weatherRes.data.main.humidity,
        rainfall: weatherRes.data.rain ? (weatherRes.data.rain['1h'] || weatherRes.data.rain['3h'] || 0) : 0
      };
    } catch (err) {
      console.error("Weather API failed, using fallback:", err.message);
    }

    // Prediction logic (Simulating the Python RandomForestClassifier)
    const crops = [
      { name: 'Rice', minPh: 5.0, maxPh: 6.5, minTemp: 20, maxTemp: 30 },
      { name: 'Maize', minPh: 5.5, maxPh: 7.5, minTemp: 18, maxTemp: 28 },
      { name: 'Jute', minPh: 6.0, maxPh: 7.5, minTemp: 24, maxTemp: 35 },
      { name: 'Cotton', minPh: 5.5, maxPh: 8.5, minTemp: 22, maxTemp: 32 },
      { name: 'Coffee', minPh: 4.5, maxPh: 6.0, minTemp: 15, maxTemp: 25 },
      { name: 'Grapes', minPh: 5.5, maxPh: 7.0, minTemp: 15, maxTemp: 30 },
      { name: 'Mango', minPh: 5.5, maxPh: 7.5, minTemp: 25, maxTemp: 35 },
      { name: 'Banana', minPh: 6.5, maxPh: 7.5, minTemp: 20, maxTemp: 30 },
    ];

    const scoredCrops = crops.map(crop => {
      let score = 100;
      
      // pH penalty
      if (ph < crop.minPh) score -= (crop.minPh - ph) * 15;
      if (ph > crop.maxPh) score -= (ph - crop.maxPh) * 15;
      
      // Temperature penalty
      if (weather.temperature < crop.minTemp) score -= (crop.minTemp - weather.temperature) * 5;
      if (weather.temperature > crop.maxTemp) score -= (weather.temperature - crop.maxTemp) * 5;

      score += Math.random() * 5;

      return {
        name: crop.name,
        prob: Math.max(1, Math.min(99, Math.round(score)))
      };
    }).sort((a, b) => b.prob - a.prob);

    res.json({
      crop: scoredCrops[0].name,
      top3: scoredCrops.slice(0, 3),
      weather,
      lat,
      lon
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
