import { describe, expect, it } from "vitest";
import { accuracyFromSensor } from "../../../../src/domain/angles/HeadingAccuracy";

describe("accuracyFromSensor", () => {
  it("renvoie une précision connue pour une valeur positive du capteur", () => {
    // Arrange
    const sensorValue = 12;

    // Act
    const accuracy = accuracyFromSensor(sensorValue);

    // Assert
    expect(accuracy).toEqual({ status: "known", degrees: 12 });
  });

  it("renvoie une précision inconnue quand le capteur signale -1 (non calibré)", () => {
    // Arrange
    const invalidSensorValue = -1;

    // Act
    const accuracy = accuracyFromSensor(invalidSensorValue);

    // Assert
    expect(accuracy).toEqual({ status: "unknown" });
  });

  it("renvoie une précision inconnue quand le capteur ne fournit aucune valeur", () => {
    // Arrange
    const missingValue = Number.NaN;

    // Act
    const accuracy = accuracyFromSensor(missingValue);

    // Assert
    expect(accuracy).toEqual({ status: "unknown" });
  });
});
