import { expect, it } from "vitest";
import {
  compensateScreenAngle,
  headingFromAlpha,
} from "../../../../src/domain/orientation/screenCorrection";

it.each([
  [0, 0],
  [90, 270],
  [270, 90],
  [360, 0],
])("convertit alpha Android %d° en cap %d°", (alpha, expected) => {
  // Arrange
  const androidAlpha = alpha;

  // Act
  const heading = headingFromAlpha(androidAlpha);

  // Assert
  expect(heading).toBe(expected);
});

it.each([
  [100, 0, 100],
  [100, 90, 190],
  [100, 270, 10],
  [300, 90, 30],
])("compense un cap de %d° pour un écran tourné de %d° : %d°", (heading, angle, expected) => {
  // Arrange
  const screenAngle = angle;

  // Act
  const compensated = compensateScreenAngle(heading, screenAngle);

  // Assert
  expect(compensated).toBe(expected);
});
