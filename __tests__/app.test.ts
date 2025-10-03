import request from "supertest";
import app from "../src/app";
import * as svc from "../src/services/openWeatherService";

describe("Weather API", () => {
  const getCurrentSpy = jest.spyOn(
    svc.OpenWeatherService.prototype,
    "getCurrentWeatherByCity"
  );
  const getForecastSpy = jest.spyOn(
    svc.OpenWeatherService.prototype,
    "getThreeDayForecastByCity"
  );

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("GET /weather/:city returns current weather", async () => {
    getCurrentSpy.mockResolvedValue({
      city: "London",
      temperatureC: 20.5,
      condition: "Clouds",
      requestedAt: new Date().toISOString(),
    });

    const res = await request(app).get("/weather/London");
    expect(res.status).toBe(200);
    expect(res.body.city).toBe("London");
    expect(typeof res.body.temperatureC).toBe("number");
    expect(typeof res.body.condition).toBe("string");
  });

  test("GET /forecast/:city returns 3-day forecast", async () => {
    getForecastSpy.mockResolvedValue([
      { date: "2025-09-25", temperatureC: 21.1, condition: "Clouds" },
      { date: "2025-09-26", temperatureC: 22.2, condition: "Rain" },
      { date: "2025-09-27", temperatureC: 23.3, condition: "Clear" },
    ]);

    const res = await request(app).get("/forecast/Paris");
    expect(res.status).toBe(200);
    expect(res.body.city).toBe("Paris");
    expect(Array.isArray(res.body.forecast)).toBe(true);
    expect(res.body.forecast).toHaveLength(3);
  });

  test("400 when city param missing/blank", async () => {
    const res = await request(app).get("/weather/%20%20");
    expect(res.status).toBe(400);
  });

  test("404 when city not found", async () => {
    getCurrentSpy.mockRejectedValue(new svc.HttpError(404, "City not found"));
    const res = await request(app).get("/weather/UnknownCity");
    expect(res.status).toBe(404);
  });
});
