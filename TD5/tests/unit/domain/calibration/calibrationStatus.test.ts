import { expect, it } from "vitest";
import { knownAccuracy, UNKNOWN_ACCURACY } from "../../../../src/domain/angles/HeadingAccuracy";
import { nextCalibrationStatus } from "../../../../src/domain/calibration/calibrationStatus";

const THRESHOLD_DEGREES = 25;

it("demande une calibration quand la précision dépasse le seuil", () => {
  // Arrange
  const accuracy = knownAccuracy(40);

  // Act
  const status = nextCalibrationStatus("ok", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("needed");
});

it("ne demande pas de calibration à exactement le seuil", () => {
  // Arrange
  const accuracy = knownAccuracy(THRESHOLD_DEGREES);

  // Act
  const status = nextCalibrationStatus("ok", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("ok");
});

it("ne demande pas de calibration quand la précision est inconnue", () => {
  // Arrange
  const accuracy = UNKNOWN_ACCURACY;

  // Act
  const status = nextCalibrationStatus("ok", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("ok");
});

it("revient à ok quand la précision redevient bonne", () => {
  // Arrange
  const accuracy = knownAccuracy(10);

  // Act
  const status = nextCalibrationStatus("needed", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("ok");
});

it("garde une calibration demandée par l'utilisateur même avec une bonne précision", () => {
  // Arrange
  const accuracy = knownAccuracy(5);

  // Act
  const status = nextCalibrationStatus("requested", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("requested");
});

it("ne relance pas l'assistant fermé tant que la précision reste faible", () => {
  // Arrange
  const accuracy = knownAccuracy(40);

  // Act
  const status = nextCalibrationStatus("dismissed", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("dismissed");
});

it("réarme l'assistant fermé quand la précision redevient bonne", () => {
  // Arrange
  const accuracy = knownAccuracy(10);

  // Act
  const status = nextCalibrationStatus("dismissed", accuracy, THRESHOLD_DEGREES);

  // Assert
  expect(status).toBe("ok");
});
