import { expect, it } from "vitest";
import { initialBearing } from "../../../../src/domain/geo/geodesy";
import { visionCone } from "../../../../src/domain/geo/visionCone";
import { EQUATOR_ORIGIN } from "../../../fixtures/places";

const CONE = { halfAngleDegrees: 30, rangeMeters: 200 };

it("commence le cône à la position de l'utilisateur", () => {
  // Arrange
  const headingDegrees = 0;

  // Act
  const cone = visionCone(EQUATOR_ORIGIN, headingDegrees, CONE);

  // Assert
  expect(cone[0]).toBe(EQUATOR_ORIGIN);
});

it("ouvre le cône de part et d'autre du cap", () => {
  // Arrange
  const headingDegrees = 90;

  // Act
  const cone = visionCone(EQUATOR_ORIGIN, headingDegrees, CONE);

  // Assert
  const edges = [cone.at(1), cone.at(-1)].map((point) =>
    point ? Math.round(initialBearing(EQUATOR_ORIGIN, point)) : Number.NaN,
  );
  expect(edges).toEqual([60, 120]);
});
