import { Request, Response, NextFunction } from "express";
import { HttpError } from "../services/openWeatherService";

export function validateCityParam(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const city = req.params.city;
  if (!city || city.trim().length === 0) {
    return next(new HttpError(400, "City parameter is required"));
  }
  next();
}
