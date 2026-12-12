import { expect, it } from "vitest";
import { Heading } from "../../../../src/domain/angles/Heading";
import { UNKNOWN_ACCURACY } from "../../../../src/domain/angles/HeadingAccuracy";
import { Distance } from "../../../../src/domain/geo/Distance";
import { GeoPosition } from "../../../../src/domain/geo/GeoPosition";
import { TargetRelation } from "../../../../src/domain/geo/TargetRelation";
import { EQUATOR_ORIGIN } from "../../../fixtures/places";

function headingOf(degrees: number): Heading {
  return Heading.magnetic(degrees, UNKNOWN_ACCURACY);
}

it("calcule le relèvement et la distance entre la position et la cible", () => {
  // Arrange
  const east = GeoPosition.of(0, 1);

  // Act
  const relation = TargetRelation.between(EQUATOR_ORIGIN, east);

  // Assert
  expect(relation).toMatchObject({
    bearingDegrees: expect.closeTo(90, 6),
    distance: { meters: expect.closeTo(111_195, -2) },
  });
});

it("place une cible à 90° de +10° (à droite) pour un cap de 80°", () => {
  // Arrange
  const relation = TargetRelation.of(90, Distance.ofMeters(100));

  // Act
  const relative = relation.relativeTo(headingOf(80));

  // Assert
  expect(relative).toBe(10);
});

it("place une cible à 10° de +20° pour un cap de 350° en passant par le nord", () => {
  // Arrange
  const relation = TargetRelation.of(10, Distance.ofMeters(100));

  // Act
  const relative = relation.relativeTo(headingOf(350));

  // Assert
  expect(relative).toBe(20);
});

it("donne le point cardinal du relèvement de la cible", () => {
  // Arrange
  const relation = TargetRelation.of(45, Distance.ofMeters(100));

  // Act
  const cardinal = relation.bearingCardinal();

  // Assert
  expect(cardinal).toBe("NE");
});
