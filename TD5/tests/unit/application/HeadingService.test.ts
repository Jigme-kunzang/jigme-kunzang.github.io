import { expect, it } from "vitest";
import { AppStateStore } from "../../../src/application/AppStateStore";
import { HeadingService } from "../../../src/application/HeadingService";
import { knownAccuracy } from "../../../src/domain/angles/HeadingAccuracy";
import { CircularLowPassFilter } from "../../../src/domain/filters/CircularLowPassFilter";
import { SensorPermissionDeniedError } from "../../../src/shared/errors/SensorPermissionDeniedError";
import { FakeOrientationSensor } from "../../fakes/FakeOrientationSensor";
import { FixedDeclinationProvider } from "../../fakes/FixedDeclinationProvider";
import { PARIS } from "../../fixtures/places";
import { headingDegreesOf } from "../../fakes/stateFactories";

function createHeadingContext(smoothing = 0) {
  const sensor = new FakeOrientationSensor();
  const store = new AppStateStore();
  const filter = new CircularLowPassFilter({ smoothing });
  const declination = new FixedDeclinationProvider(2);
  const calibrationThresholdDegrees = 25;
  const service = new HeadingService({
    sensor,
    store,
    filter,
    declination,
    calibrationThresholdDegrees,
  });
  return { sensor, store, service };
}

it("reste en attente tant qu'aucune lecture n'est reçue", async () => {
  // Arrange
  const { store, service } = createHeadingContext();

  // Act
  await service.start();

  // Assert
  expect(store.getState().heading).toEqual({ status: "waiting" });
});

it("publie dans le store le cap lu par le capteur", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();

  // Act
  sensor.emit({ compassHeading: 90 });

  // Assert
  expect(headingDegreesOf(store.getState())).toBeCloseTo(90, 6);
});

it("corrige le cap selon la rotation de l'écran", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();

  // Act
  sensor.emit({ compassHeading: 90, screenAngle: 90 });

  // Assert
  expect(headingDegreesOf(store.getState())).toBeCloseTo(180, 6);
});

it("lisse les lectures successives du capteur", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext(0.5);
  await service.start();
  sensor.emit({ compassHeading: 0 });

  // Act
  sensor.emit({ compassHeading: 90 });

  // Assert
  expect(headingDegreesOf(store.getState())).toBeLessThan(90);
});

it("publie l'inclinaison du téléphone avec le cap", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();

  // Act
  sensor.emit({ beta: 60, gamma: 0 });

  // Assert
  expect(store.getState().heading).toMatchObject({
    tilt: { pitchDegrees: expect.closeTo(-30, 6) },
  });
});

it("remonte SensorPermissionDeniedError quand l'accès au capteur est refusé", async () => {
  // Arrange
  const { sensor, service } = createHeadingContext();
  sensor.failOnStartWith(new SensorPermissionDeniedError());

  // Act
  const starting = service.start();

  // Assert
  await expect(starting).rejects.toBeInstanceOf(SensorPermissionDeniedError);
});

it("arrête le capteur quand le service s'arrête", async () => {
  // Arrange
  const { sensor, service } = createHeadingContext();
  await service.start();

  // Act
  service.stop();

  // Assert
  expect(sensor.isRunning()).toBe(false);
});

it("ne double pas les lectures quand le service est redémarré", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext(0.5);
  await service.start();
  await service.start();

  // Act
  sensor.emit({ compassHeading: 0 });
  sensor.emit({ compassHeading: 90 });

  // Assert
  expect(headingDegreesOf(store.getState())).toBeCloseTo(63.43, 1);
});

it("publie un cap corrigé vers le vrai nord quand la position est connue", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  store.update({ position: { status: "ready", position: PARIS } });
  await service.start();

  // Act
  sensor.emit({ compassHeading: 90 });

  // Assert
  expect(store.getState().heading).toMatchObject({
    heading: { degrees: expect.closeTo(92, 6), reference: "true" },
  });
});

it("garde le nord magnétique tant que la position est inconnue", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();

  // Act
  sensor.emit({ compassHeading: 90 });

  // Assert
  expect(store.getState().heading).toMatchObject({ heading: { reference: "magnetic" } });
});

it("fige le cap pendant la pause", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();
  sensor.emit({ compassHeading: 90 });
  store.update({ paused: true });

  // Act
  sensor.emit({ compassHeading: 180 });

  // Assert
  expect(headingDegreesOf(store.getState())).toBeCloseTo(90, 6);
});

it("demande une calibration et oublie l'historique du filtre lors d'une recalibration", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext(0.9);
  await service.start();
  sensor.emit({ compassHeading: 10 });

  // Act
  service.recalibrate();
  sensor.emit({ compassHeading: 200 });

  // Assert
  expect([headingDegreesOf(store.getState()), store.getState().calibration]).toEqual([
    expect.closeTo(200, 6),
    "requested",
  ]);
});

it("signale qu'une calibration est nécessaire quand la précision du capteur est faible", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();

  // Act
  sensor.emit({ compassHeading: 90, accuracy: knownAccuracy(40) });

  // Assert
  expect(store.getState().calibration).toBe("needed");
});

it("ne rouvre pas l'assistant après « Terminé » tant que la précision reste faible", async () => {
  // Arrange
  const { sensor, store, service } = createHeadingContext();
  await service.start();
  sensor.emit({ compassHeading: 90, accuracy: knownAccuracy(40) });

  // Act
  service.completeCalibration();
  sensor.emit({ compassHeading: 90, accuracy: knownAccuracy(40) });

  // Assert
  expect(store.getState().calibration).toBe("dismissed");
});
