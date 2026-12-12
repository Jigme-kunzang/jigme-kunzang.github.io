import { AppError } from "./AppError";

export class InvalidGeoPositionError extends AppError {
  private constructor(message: string) {
    super(message);
  }

  static latitude(value: number): InvalidGeoPositionError {
    return new InvalidGeoPositionError(
      `Latitude invalide (${value}) : choisissez un point entre -90 et 90 degrés.`,
    );
  }

  static longitude(value: number): InvalidGeoPositionError {
    return new InvalidGeoPositionError(
      `Longitude invalide (${value}) : choisissez un point entre -180 et 180 degrés.`,
    );
  }
}
