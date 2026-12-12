import { expect, it } from "vitest";
import { shortestAngularDifference } from "../../../../src/domain/angles/angleMath";
import { CircularLowPassFilter } from "../../../../src/domain/filters/CircularLowPassFilter";

function pushAll(filter: CircularLowPassFilter, samples: readonly number[]): void {
  samples.forEach((degrees) => filter.push(degrees));
}

it("prend directement la première mesure reçue", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.8 });

  // Act
  filter.push(200);

  // Assert
  expect(filter.value()).toBeCloseTo(200, 6);
});

it("laisse inchangée une valeur stable", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.5 });

  // Act
  pushAll(filter, [90, 90, 90, 90]);

  // Assert
  expect(filter.value()).toBeCloseTo(90, 6);
});

it("lisse autour de 0° sans basculer vers 180° quand les mesures oscillent entre 359° et 1°", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.5 });

  // Act
  pushAll(filter, [359, 1, 359, 1]);

  // Assert
  expect(Math.abs(shortestAngularDifference(filter.value(), 0))).toBeLessThan(2);
});

it("converge vers une nouvelle direction après 10 mesures", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.5 });
  filter.push(0);

  // Act
  pushAll(
    filter,
    Array.from({ length: 10 }, () => 90),
  );

  // Assert
  expect(filter.value()).toBeCloseTo(90, 0);
});

it("amortit un changement brusque de direction", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.5 });
  filter.push(0);

  // Act
  filter.push(90);

  // Assert
  expect(filter.value()).toBeLessThan(90);
});

it("oublie l'historique après une réinitialisation", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.9 });
  pushAll(filter, [10, 10, 10]);

  // Act
  filter.reset();
  filter.push(200);

  // Assert
  expect(filter.value()).toBeCloseTo(200, 6);
});

it.each([-0.1, 1, 1.5])("refuse un lissage de %d hors de [0, 1[", (smoothing) => {
  // Arrange
  const createFilter = () => new CircularLowPassFilter({ smoothing });

  // Act
  const act = createFilter;

  // Assert
  expect(act).toThrow(RangeError);
});
