import axios, { AxiosInstance } from "axios";
import { config } from "../config/env";

export interface CurrentWeather {
  city: string;
  temperatureC: number;
  condition: string;
  requestedAt: string;
}

export interface DailyForecastEntry {
  date: string; // ISO date
  temperatureC: number;
  condition: string;
}

export class OpenWeatherService {
  private readonly http: AxiosInstance;
  private readonly apiKey: string;

  constructor() {
    this.apiKey = config.openWeatherApiKey;
    this.http = axios.create({
      baseURL: config.openWeatherBaseUrl,
      timeout: 10000,
    });
  }

  async getCurrentWeatherByCity(city: string): Promise<CurrentWeather> {
    if (!city || city.trim().length === 0) {
      throw createBadRequest("City is required");
    }

    try {
      const response = await this.http.get("/weather", {
        params: {
          q: city,
          units: "metric",
          appid: this.apiKey,
        },
      });

      const data = response.data as any;
      return {
        city: data.name,
        temperatureC: toNumber(data.main?.temp),
        condition: data.weather?.[0]?.main ?? "Unknown",
        requestedAt: new Date().toISOString(),
      };
    } catch (error: any) {
      throw mapAxiosError(error);
    }
  }

  async getThreeDayForecastByCity(city: string): Promise<DailyForecastEntry[]> {
    if (!city || city.trim().length === 0) {
      throw createBadRequest("City is required");
    }

    try {
      const response = await this.http.get("/forecast", {
        params: {
          q: city,
          units: "metric",
          appid: this.apiKey,
        },
      });

      const data = response.data as any;
      // API returns 3-hourly forecasts for 5 days. Group by date and pick midday entries.
      const byDate: Record<string, { temps: number[]; condition: string }[]> =
        {} as any;
      for (const item of data.list ?? []) {
        const dtTxt: string = item.dt_txt; // e.g., '2023-09-23 12:00:00'
        const date = dtTxt.split(" ")[0];
        if (!byDate[date]) byDate[date] = [];
        byDate[date].push({
          temps: [toNumber(item.main?.temp)],
          condition: item.weather?.[0]?.main ?? "Unknown",
        });
      }

      const sortedDates = Object.keys(byDate).sort();
      const nextThree = sortedDates.slice(0, 3);

      return nextThree.map((date) => {
        const entries = byDate[date];
        const temps = entries.flatMap((e) => e.temps);
        const avgTemp =
          temps.reduce((a, b) => a + b, 0) / Math.max(temps.length, 1);
        // Take the most frequent condition for the day
        const condition =
          mostFrequent(entries.map((e) => e.condition)) ?? "Unknown";
        return {
          date,
          temperatureC: Number(avgTemp.toFixed(1)),
          condition,
        };
      });
    } catch (error: any) {
      throw mapAxiosError(error);
    }
  }
}

function toNumber(value: any): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function mostFrequent(values: string[]): string | undefined {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: string | undefined;
  let bestCount = -1;
  for (const [v, c] of counts) {
    if (c > bestCount) {
      best = v;
      bestCount = c;
    }
  }
  return best;
}

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function createBadRequest(message: string): HttpError {
  return new HttpError(400, message);
}

function mapAxiosError(error: any): HttpError {
  // OpenWeather sends 404 for unknown city with JSON: { cod: '404', message: 'city not found' }
  if (error?.response) {
    const status = error.response.status;
    const msg = error.response.data?.message ?? "Request failed";
    if (status === 404) return new HttpError(404, "City not found");
    if (status === 401) return new HttpError(401, "Invalid API key");
    return new HttpError(status, msg);
  }
  if (error?.request) {
    return new HttpError(503, "Upstream service unavailable");
  }
  return new HttpError(500, "Internal error");
}
