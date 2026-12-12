import { expect, it } from "vitest";
import { Heading } from "../../../../src/domain/angles/Heading";
import { UNKNOWN_ACCURACY } from "../../../../src/domain/angles/HeadingAccuracy";
import {
  directionOf,
  locateObject,
} from "../../../../src/domain/detection/directionFromBoundingBox";

const FRAME = { widthPixels: 600, horizontalFovDegrees: 60 };

function headingOf(degrees: number): Heading {
  return Heading.magnetic(degrees, UNKNOWN_ACCURACY);
}

function boxCenteredAt(centerX: number) {
  return { x: centerX - 50, y: 0, width: 100, height: 100 };
}

it("donne le cap du téléphone pour un objet centré dans l'image", () => {
  // Arrange
  const box = boxCenteredAt(300);

  // Act
  const direction = directionOf(box, FRAME, headingOf(120));

  // Assert
  expect(direction).toBe(120);
});

it("ajoute la moitié du champ de vision pour un objet au bord droit", () => {
  // Arrange
  const box = boxCenteredAt(600);

  // Act
  const direction = directionOf(box, FRAME, headingOf(120));

  // Assert
  expect(direction).toBe(150);
});

it("retire la moitié du champ de vision pour un objet au bord gauche", () => {
  // Arrange
  const box = boxCenteredAt(0);

  // Act
  const direction = directionOf(box, FRAME, headingOf(120));

  // Assert
  expect(direction).toBe(90);
});

it("passe par le nord sans sortir de [0, 360)", () => {
  // Arrange
  const box = boxCenteredAt(600);

  // Act
  const direction = directionOf(box, FRAME, headingOf(350));

  // Assert
  expect(direction).toBe(20);
});

it("situe un objet détecté avec son étiquette, sa direction et son point cardinal", () => {
  // Arrange
  const detected = { label: "person", score: 0.9, box: boxCenteredAt(300) };

  // Act
  const located = locateObject(detected, FRAME, headingOf(45));

  // Assert
  expect(located).toEqual({ label: "person", score: 0.9, bearingDegrees: 45, cardinal: "NE" });
});
