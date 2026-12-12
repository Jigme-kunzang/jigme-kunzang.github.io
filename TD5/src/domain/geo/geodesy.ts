import { normalizeDegrees, toDegrees, toRadians } from "../angles/angleMath";
import { Distance } from "./Distance";
import { GeoPosition } from "./GeoPosition";

const EARTH_RADIUS_METERS = 6_371_000;

export interface Displacement {
  readonly bearingDegrees: number;
  readonly meters: number;
}

function wrapLongitude(longitude: number): number {
  return normalizeDegrees(longitude + 180) - 180;
}

export function haversineDistance(from: GeoPosition, to: GeoPosition): Distance {
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const halfChordSquared =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  const angularDistance =
    2 * Math.atan2(Math.sqrt(halfChordSquared), Math.sqrt(1 - halfChordSquared));
  return Distance.ofMeters(EARTH_RADIUS_METERS * angularDistance);
}

export function initialBearing(from: GeoPosition, to: GeoPosition): number {
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const east = Math.sin(longitudeDelta) * Math.cos(toLatitude);
  const north =
    Math.cos(fromLatitude) * Math.sin(toLatitude) -
    Math.sin(fromLatitude) * Math.cos(toLatitude) * Math.cos(longitudeDelta);
  return normalizeDegrees(toDegrees(Math.atan2(east, north)));
}

export function destinationPoint(origin: GeoPosition, displacement: Displacement): GeoPosition {
  const latitude = toRadians(origin.latitude);
  const bearing = toRadians(displacement.bearingDegrees);
  const angularDistance = displacement.meters / EARTH_RADIUS_METERS;
  const destinationLatitude = Math.asin(
    Math.sin(latitude) * Math.cos(angularDistance) +
      Math.cos(latitude) * Math.sin(angularDistance) * Math.cos(bearing),
  );
  const longitudeDelta = Math.atan2(
    Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(latitude),
    Math.cos(angularDistance) - Math.sin(latitude) * Math.sin(destinationLatitude),
  );
  return GeoPosition.of(
    toDegrees(destinationLatitude),
    wrapLongitude(origin.longitude + toDegrees(longitudeDelta)),
  );
}
