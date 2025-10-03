import express, { Request, Response, NextFunction } from "express";
import { OpenWeatherService, HttpError } from "./services/openWeatherService";
import { validateCityParam } from "./middleware/validation";

const app = express();
const weatherService = new OpenWeatherService();

app.get(
  "/weather/:city",
  validateCityParam,
  async (req: Request, res: Response, next: NextFunction) => {
    const { city } = req.params;
    try {
      const weather = await weatherService.getCurrentWeatherByCity(city);
      res.json(weather);
    } catch (err) {
      next(err);
    }
  }
);

app.get(
  "/forecast/:city",
  validateCityParam,
  async (req: Request, res: Response, next: NextFunction) => {
    const { city } = req.params;
    try {
      const forecast = await weatherService.getThreeDayForecastByCity(city);
      res.json({ city, forecast });
    } catch (err) {
      next(err);
    }
  }
);

// 404 for unknown routes
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

// Centralized error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  return res.status(500).json({ error: "Internal Server Error" });
});

export default app;
