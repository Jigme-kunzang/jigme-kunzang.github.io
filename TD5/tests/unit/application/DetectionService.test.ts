import { expect, it } from "vitest";
import { AppStateStore } from "../../../src/application/AppStateStore";
import { DetectionService } from "../../../src/application/DetectionService";
import type { DetectedObject } from "../../../src/domain/detection/DetectedObject";
import { ModelLoadError } from "../../../src/shared/errors/ModelLoadError";
import { FakeObjectDetector } from "../../fakes/FakeObjectDetector";
import { FakeScheduler } from "../../fakes/FakeScheduler";
import { readyHeadingState } from "../../fakes/stateFactories";

const SETTINGS = { intervalMs: 150, cameraLongSideFovDegrees: 60, minimumScore: 0.5 };
const FRAME = { widthPixels: 600, heightPixels: 800 };

function centeredObject(label: string, score = 0.9): DetectedObject {
  return { label, score, box: { x: 250, y: 300, width: 100, height: 200 } };
}

async function createDetectionContext(headingDegrees = 90) {
  const detector = new FakeObjectDetector();
  const store = new AppStateStore();
  const scheduler = new FakeScheduler();
  store.update({ heading: readyHeadingState(headingDegrees) });
  const service = new DetectionService({ detector, store, scheduler, settings: SETTINGS });
  await service.start();
  return { detector, store, scheduler, service };
}

it("charge le modèle de détection au démarrage", async () => {
  // Arrange
  const { detector } = await createDetectionContext();

  // Act
  const loaded = detector.isLoaded();

  // Assert
  expect(loaded).toBe(true);
});

it("planifie les inférences à la cadence configurée", async () => {
  // Arrange
  const { scheduler } = await createDetectionContext();

  // Act
  const intervals = scheduler.activeIntervals();

  // Assert
  expect(intervals).toEqual([150]);
});

it("lance une inférence à chaque période écoulée", async () => {
  // Arrange
  const { detector, scheduler } = await createDetectionContext();

  // Act
  await scheduler.advanceBy(450);

  // Assert
  expect(detector.detectCalls()).toBe(3);
});

it("ne lance pas de seconde inférence tant que la première n'est pas terminée", async () => {
  // Arrange
  const { detector, scheduler } = await createDetectionContext();
  detector.holdResponses();

  // Act
  await scheduler.advanceBy(450);

  // Assert
  expect(detector.detectCalls()).toBe(1);
});

it("reprend les inférences une fois la précédente terminée", async () => {
  // Arrange
  const { detector, scheduler } = await createDetectionContext();
  detector.holdResponses();
  await scheduler.advanceBy(300);

  // Act
  detector.releasePending();
  await scheduler.advanceBy(150);

  // Assert
  expect(detector.detectCalls()).toBe(2);
});

it("publie les objets détectés avec leur direction absolue", async () => {
  // Arrange
  const { detector, store, service } = await createDetectionContext(90);
  detector.respondWith({ frame: FRAME, objects: [centeredObject("person")] });

  // Act
  await service.detectOnce();

  // Assert
  expect(store.getState().detections).toEqual([
    { label: "person", score: 0.9, bearingDegrees: 90, cardinal: "E" },
  ]);
});

it("publie une liste vide quand rien n'est détecté", async () => {
  // Arrange
  const { detector, store, service } = await createDetectionContext();
  detector.respondWith({ frame: FRAME, objects: [] });

  // Act
  await service.detectOnce();

  // Assert
  expect(store.getState().detections).toEqual([]);
});

it("ignore les détections dont le score est sous le minimum", async () => {
  // Arrange
  const { detector, store, service } = await createDetectionContext();
  detector.respondWith({ frame: FRAME, objects: [centeredObject("cat", 0.3)] });

  // Act
  await service.detectOnce();

  // Assert
  expect(store.getState().detections).toEqual([]);
});

it("n'analyse pas l'image tant que le cap est inconnu", async () => {
  // Arrange
  const { detector, store, service } = await createDetectionContext();
  store.update({ heading: { status: "waiting" } });

  // Act
  await service.detectOnce();

  // Assert
  expect(detector.detectCalls()).toBe(0);
});

it("arrête la cadence, vide les détections et libère le modèle à l'arrêt", async () => {
  // Arrange
  const { detector, store, scheduler, service } = await createDetectionContext();
  detector.respondWith({ frame: FRAME, objects: [centeredObject("person")] });
  await service.detectOnce();

  // Act
  service.stop();

  // Assert
  expect([scheduler.activeIntervals(), store.getState().detections, detector.isLoaded()]).toEqual([
    [],
    [],
    false,
  ]);
});

it("remonte ModelLoadError quand le modèle ne se charge pas", async () => {
  // Arrange
  const detector = new FakeObjectDetector();
  detector.failOnLoadWith(ModelLoadError.objectDetection());
  const deps = { detector, store: new AppStateStore(), scheduler: new FakeScheduler() };
  const service = new DetectionService({ ...deps, settings: SETTINGS });

  // Act
  const starting = service.start();

  // Assert
  await expect(starting).rejects.toBeInstanceOf(ModelLoadError);
});

it("s'arrête et prévient l'utilisateur quand une inférence échoue", async () => {
  // Arrange
  const { detector, store, scheduler, service } = await createDetectionContext();
  detector.failOnDetectWith(new Error("contexte WebGL perdu"));

  // Act
  await service.detectOnce();

  // Assert
  expect([scheduler.activeIntervals(), store.getState().notices]).toEqual([
    [],
    ["Erreur inattendue : contexte WebGL perdu"],
  ]);
});

it("n'analyse pas l'image pendant la pause", async () => {
  // Arrange
  const { detector, store, service } = await createDetectionContext();
  store.update({ paused: true });

  // Act
  await service.detectOnce();

  // Assert
  expect(detector.detectCalls()).toBe(0);
});
