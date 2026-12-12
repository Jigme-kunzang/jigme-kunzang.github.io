import { expect, it } from "vitest";
import { tiltFromDeviceAngles } from "../../../../src/domain/orientation/Tilt";

function upright(changes: { beta?: number; gamma?: number; screenAngle?: number } = {}) {
  return { beta: 90, gamma: 0, screenAngle: 0, ...changes };
}

it("donne un tangage et un roulis nuls quand le téléphone est tenu droit", () => {
  // Arrange
  const angles = upright();

  // Act
  const tilt = tiltFromDeviceAngles(angles);

  // Assert
  expect(tilt).toMatchObject({
    pitchDegrees: expect.closeTo(0, 6),
    rollDegrees: expect.closeTo(0, 6),
  });
});

it.each([
  [45, -45],
  [0, -90],
  [180, 90],
])("donne un tangage de %d° → %d° (négatif vers le sol)", (beta, expected) => {
  // Arrange
  const angles = upright({ beta });

  // Act
  const tilt = tiltFromDeviceAngles(angles);

  // Assert
  expect(tilt.pitchDegrees).toBeCloseTo(expected, 6);
});

it("n'ajoute pas de roulis quand gamma vient d'une rotation autour de la verticale", () => {
  // Arrange
  const angles = upright({ gamma: 30 });

  // Act
  const tilt = tiltFromDeviceAngles(angles);

  // Assert
  expect(tilt.rollDegrees).toBeCloseTo(0, 6);
});

it("mesure un roulis de 30° quand le téléphone droit est tourné comme un volant", () => {
  // Arrange
  const angles = upright({ beta: 60, gamma: -90 });

  // Act
  const tilt = tiltFromDeviceAngles(angles);

  // Assert
  expect(tilt).toMatchObject({
    pitchDegrees: expect.closeTo(0, 6),
    rollDegrees: expect.closeTo(30, 6),
  });
});

it("compense la rotation de l'écran en paysage", () => {
  // Arrange
  const landscapeUpright = { beta: 0, gamma: -90, screenAngle: 90 };

  // Act
  const tilt = tiltFromDeviceAngles(landscapeUpright);

  // Assert
  expect(tilt.rollDegrees).toBeCloseTo(0, 6);
});
