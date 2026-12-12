import { expect, it } from "vitest";
import { Distance } from "../../../../src/domain/geo/Distance";

it.each([
  [627.4, "627 m"],
  [0, "0 m"],
  [999.4, "999 m"],
  [1234, "1,2 km"],
  [392_460, "392,5 km"],
])("affiche %d mètres sous la forme « %s »", (meters, expected) => {
  // Arrange
  const distance = Distance.ofMeters(meters);

  // Act
  const text = distance.toDisplayText();

  // Assert
  expect(text).toBe(expected);
});

it("refuse une distance négative", () => {
  // Arrange
  const negativeMeters = -1;

  // Act
  const create = () => Distance.ofMeters(negativeMeters);

  // Assert
  expect(create).toThrow(RangeError);
});
