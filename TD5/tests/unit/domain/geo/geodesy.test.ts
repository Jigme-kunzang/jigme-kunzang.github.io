import { expect, it } from "vitest";
import { GeoPosition } from "../../../../src/domain/geo/GeoPosition";
import {
  destinationPoint,
  haversineDistance,
  initialBearing,
} from "../../../../src/domain/geo/geodesy";
import { EQUATOR_ORIGIN, LYON, PARIS } from "../../../fixtures/places";

it("mesure environ 392 km entre Paris et Lyon (tolérance 1 %)", () => {
  // Arrange
  const expectedMeters = 392_000;

  // Act
  const distance = haversineDistance(PARIS, LYON);

  // Assert
  expect(Math.abs(distance.meters - expectedMeters) / expectedMeters).toBeLessThan(0.01);
});

it("mesure une distance nulle entre un point et lui-même", () => {
  // Arrange
  const samePoint = PARIS;

  // Act
  const distance = haversineDistance(samePoint, samePoint);

  // Assert
  expect(distance.meters).toBe(0);
});

it("donne un relèvement de 0° vers un point plein nord", () => {
  // Arrange
  const north = GeoPosition.of(1, 0);

  // Act
  const bearing = initialBearing(EQUATOR_ORIGIN, north);

  // Assert
  expect(bearing).toBeCloseTo(0, 6);
});

it("donne un relèvement d'environ 90° vers un point plein est", () => {
  // Arrange
  const east = GeoPosition.of(0, 1);

  // Act
  const bearing = initialBearing(EQUATOR_ORIGIN, east);

  // Assert
  expect(bearing).toBeCloseTo(90, 6);
});

it("donne un relèvement dans [0, 360) vers un point à l'ouest", () => {
  // Arrange
  const west = GeoPosition.of(0, -1);

  // Act
  const bearing = initialBearing(EQUATOR_ORIGIN, west);

  // Assert
  expect(bearing).toBeCloseTo(270, 6);
});

it("trouve le point situé à 111,2 km plein est de l'origine (1° de longitude)", () => {
  // Arrange
  const meters = 111_195;

  // Act
  const destination = destinationPoint(EQUATOR_ORIGIN, { bearingDegrees: 90, meters });

  // Assert
  expect(destination).toMatchObject({
    latitude: expect.closeTo(0, 4),
    longitude: expect.closeTo(1, 3),
  });
});
