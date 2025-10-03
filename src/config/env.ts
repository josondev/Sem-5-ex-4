import dotenv from "dotenv";

dotenv.config();

export interface AppConfig {
  port: number;
  openWeatherApiKey: string;
  openWeatherBaseUrl: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config: AppConfig = {
  port: Number(process.env.PORT ?? 3000),
  openWeatherApiKey: getRequiredEnv("OPENWEATHER_API_KEY"),
  openWeatherBaseUrl:
    process.env.OPENWEATHER_BASE_URL ??
    "https://api.openweathermap.org/data/2.5",
};
