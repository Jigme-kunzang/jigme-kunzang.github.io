import { InvalidGeoPositionError } from "../../shared/errors/InvalidGeoPositionError";

const MAX_LATITUDE_DEGREES = 90;
const MAX_LONGITUDE_DEGREES = 180;

function isWithinLimit(value: number, limit: number): boolean {
  return Math.abs(value) <= limit;
}

export class GeoPosition {
  private constructor(
    readonly latitude: number,
    readonly longitude: number,
  ) {}

  static of(latitude: number, longitude: number): GeoPosition {
    if (!isWithinLimit(latitude, MAX_LATITUDE_DEGREES)) {
      throw InvalidGeoPositionError.latitude(latitude);
    }
    if (!isWithinLimit(longitude, MAX_LONGITUDE_DEGREES)) {
      throw InvalidGeoPositionError.longitude(longitude);
    }
    return new GeoPosition(latitude, longitude);
  }
}
