import { expect, it } from "vitest";
import { GeoPosition } from "../../../../src/domain/geo/GeoPosition";
import { InvalidGeoPositionError } from "../../../../src/shared/errors/InvalidGeoPositionError";

it("crée une position avec la latitude et la longitude données", () => {
  // Arrange
  const latitude = 48.8566;
  const longitude = 2.3522;

  // Act
  const position = GeoPosition.of(latitude, longitude);

  // Assert
  expect(position).toMatchObject({ latitude, longitude });
});

it("refuse une latitude hors de [-90, 90] avec un message qui cite la valeur", () => {
  // Arrange
  const invalidLatitude = 91;

  // Act
  const create = () => GeoPosition.of(invalidLatitude, 0);

  // Assert
  expect(create).toThrow(/91/);
});

it.each([
  [0, 181],
  [0, -180.5],
  [Number.NaN, 0],
])("refuse la position (%d, %d) avec InvalidGeoPositionError", (latitude, longitude) => {
  // Arrange
  const coordinates = { latitude, longitude };

  // Act
  const create = () => GeoPosition.of(coordinates.latitude, coordinates.longitude);

  // Assert
  expect(create).toThrow(InvalidGeoPositionError);
});
