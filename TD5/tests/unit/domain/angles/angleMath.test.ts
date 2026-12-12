import { describe, expect, it } from "vitest";
import {
  normalizeDegrees,
  shortestAngularDifference,
  toDegrees,
  toRadians,
} from "../../../../src/domain/angles/angleMath";

describe("normalizeDegrees", () => {
  it.each([
    [-10, 350],
    [370, 10],
    [720, 0],
    [360, 0],
    [0, 0],
    [-360, 0],
  ])("ramène %d° à %d° dans [0, 360)", (degrees, expected) => {
    // Arrange
    const input = degrees;

    // Act
    const normalized = normalizeDegrees(input);

    // Assert
    expect(normalized).toBe(expected);
  });
});

describe("shortestAngularDifference", () => {
  it("renvoie +20° pour aller de 350° à 10° en passant par le nord", () => {
    // Arrange
    const from = 350;
    const to = 10;

    // Act
    const difference = shortestAngularDifference(from, to);

    // Assert
    expect(difference).toBe(20);
  });

  it("renvoie -20° pour aller de 10° à 350° en passant par le nord", () => {
    // Arrange
    const from = 10;
    const to = 350;

    // Act
    const difference = shortestAngularDifference(from, to);

    // Assert
    expect(difference).toBe(-20);
  });

  it("renvoie un demi-tour de 180° pour aller de 0° à 180°", () => {
    // Arrange
    const from = 0;
    const to = 180;

    // Act
    const difference = shortestAngularDifference(from, to);

    // Assert
    expect(Math.abs(difference)).toBe(180);
  });
});

describe("conversions d'unités", () => {
  it("convertit 180° en π radians", () => {
    // Arrange
    const degrees = 180;

    // Act
    const radians = toRadians(degrees);

    // Assert
    expect(radians).toBeCloseTo(Math.PI, 10);
  });

  it("convertit π/2 radians en 90°", () => {
    // Arrange
    const radians = Math.PI / 2;

    // Act
    const degrees = toDegrees(radians);

    // Assert
    expect(degrees).toBeCloseTo(90, 10);
  });
});
