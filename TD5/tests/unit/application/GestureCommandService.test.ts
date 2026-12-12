import { expect, it, vi } from "vitest";
import { AppStateStore } from "../../../src/application/AppStateStore";
import type { Command } from "../../../src/application/commands/Command";
import { GestureCommandService } from "../../../src/application/GestureCommandService";
import type { Gesture } from "../../../src/domain/gestures/Gesture";
import { GestureClassifier } from "../../../src/domain/gestures/GestureClassifier";
import { GestureStabilizer } from "../../../src/domain/gestures/GestureStabilizer";
import { ModelLoadError } from "../../../src/shared/errors/ModelLoadError";
import { FakeHandLandmarkSource } from "../../fakes/FakeHandLandmarkSource";
import { FakeScheduler } from "../../fakes/FakeScheduler";
import fist from "../../fixtures/hands/fist.json";
import openHand from "../../fixtures/hands/open-hand.json";

const INTERVAL_MS = 100;
const REQUIRED_FRAMES = 3;

function createSpyCommands() {
  const lockCommand = { execute: vi.fn() };
  const pauseCommand = { execute: vi.fn() };
  const commands = new Map<Gesture, Command>([
    ["fist", lockCommand],
    ["open-hand", pauseCommand],
  ]);
  return { lockCommand, pauseCommand, commands };
}

function createGestureContext() {
  const source = new FakeHandLandmarkSource();
  const scheduler = new FakeScheduler();
  const store = new AppStateStore();
  const { lockCommand, pauseCommand, commands } = createSpyCommands();
  const service = new GestureCommandService({
    source,
    classifier: new GestureClassifier(),
    stabilizer: new GestureStabilizer({ requiredFrames: REQUIRED_FRAMES }),
    commands,
    scheduler,
    store,
    intervalMs: INTERVAL_MS,
  });
  return { source, scheduler, store, lockCommand, pauseCommand, service };
}

it("charge le modèle de la main et planifie la reconnaissance à la cadence configurée", async () => {
  // Arrange
  const { source, scheduler, service } = createGestureContext();

  // Act
  await service.start();

  // Assert
  expect([source.isLoaded(), scheduler.activeIntervals()]).toEqual([true, [INTERVAL_MS]]);
});

it("n'exécute rien tant que le geste n'est pas stable", async () => {
  // Arrange
  const { source, scheduler, lockCommand, service } = createGestureContext();
  source.showHand(fist);
  await service.start();

  // Act
  await scheduler.advanceBy(INTERVAL_MS * (REQUIRED_FRAMES - 1));

  // Assert
  expect(lockCommand.execute).not.toHaveBeenCalled();
});

it("exécute la commande du poing une seule fois quand le poing reste stable", async () => {
  // Arrange
  const { source, scheduler, lockCommand, service } = createGestureContext();
  source.showHand(fist);
  await service.start();

  // Act
  await scheduler.advanceBy(INTERVAL_MS * 10);

  // Assert
  expect(lockCommand.execute).toHaveBeenCalledOnce();
});

it("exécute de nouveau la commande après que la main a disparu", async () => {
  // Arrange
  const { source, scheduler, lockCommand, service } = createGestureContext();
  source.showHand(fist);
  await service.start();
  await scheduler.advanceBy(INTERVAL_MS * 5);
  source.showHand([]);
  await scheduler.advanceBy(INTERVAL_MS * 5);

  // Act
  source.showHand(fist);
  await scheduler.advanceBy(INTERVAL_MS * 5);

  // Assert
  expect(lockCommand.execute).toHaveBeenCalledTimes(2);
});

it("publie le geste stable dans le store", async () => {
  // Arrange
  const { source, scheduler, store, service } = createGestureContext();
  source.showHand(openHand);
  await service.start();

  // Act
  await scheduler.advanceBy(INTERVAL_MS * REQUIRED_FRAMES);

  // Assert
  expect(store.getState().gesture).toBe("open-hand");
});

it("ne lance pas de seconde détection de la main pendant la première", async () => {
  // Arrange
  const { source, scheduler, service } = createGestureContext();
  source.holdResponses();
  await service.start();

  // Act
  await scheduler.advanceBy(INTERVAL_MS * 5);

  // Assert
  expect(source.detectCalls()).toBe(1);
});

it("arrête la cadence, libère le modèle et efface le geste à l'arrêt", async () => {
  // Arrange
  const { source, scheduler, store, service } = createGestureContext();
  source.showHand(openHand);
  await service.start();
  await scheduler.advanceBy(INTERVAL_MS * REQUIRED_FRAMES);

  // Act
  service.stop();

  // Assert
  expect([scheduler.activeIntervals(), source.isLoaded(), store.getState().gesture]).toEqual([
    [],
    false,
    "none",
  ]);
});

it("remonte ModelLoadError quand le modèle de la main ne se charge pas", async () => {
  // Arrange
  const { source, service } = createGestureContext();
  source.failOnLoadWith(ModelLoadError.handPose());

  // Act
  const starting = service.start();

  // Assert
  await expect(starting).rejects.toBeInstanceOf(ModelLoadError);
});

it("s'arrête et prévient l'utilisateur quand la détection de la main échoue", async () => {
  // Arrange
  const { source, scheduler, store, service } = createGestureContext();
  source.failOnDetectWith(new Error("vidéo indisponible"));
  await service.start();

  // Act
  await scheduler.advanceBy(INTERVAL_MS);

  // Assert
  expect([scheduler.activeIntervals(), store.getState().notices]).toEqual([
    [],
    ["Erreur inattendue : vidéo indisponible"],
  ]);
});
