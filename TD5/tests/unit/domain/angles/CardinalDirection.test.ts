import { expect, it } from "vitest";
import { cardinalFromDegrees } from "../../../../src/domain/angles/CardinalDirection";

it.each([
  [0, "N"],
  [22, "NNE"],
  [45, "NE"],
  [90, "E"],
  [135, "SE"],
  [180, "S"],
  [270, "O"],
  [315, "NO"],
  [359, "N"],
])("associe %d° au point cardinal %s", (degrees, expected) => {
  // Arrange
  const heading = degrees;

  // Act
  const direction = cardinalFromDegrees(heading);

  // Assert
  expect(direction).toBe(expected);
});

it("reste sur N juste avant la limite de secteur à 11,25°", () => {
  // Arrange
  const justBeforeLimit = 11.24;

  // Act
  const direction = cardinalFromDegrees(justBeforeLimit);

  // Assert
  expect(direction).toBe("N");
});

it("passe à NNE à partir de la limite de secteur à 11,25°", () => {
  // Arrange
  const limit = 11.25;

  // Act
  const direction = cardinalFromDegrees(limit);

  // Assert
  expect(direction).toBe("NNE");
});

it("accepte un angle négatif en le normalisant", () => {
  // Arrange
  const westAsNegative = -90;

  // Act
  const direction = cardinalFromDegrees(westAsNegative);

  // Assert
  expect(direction).toBe("O");
});
