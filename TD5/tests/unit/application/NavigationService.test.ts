import { expect, it } from "vitest";
import { AppStateStore } from "../../../src/application/AppStateStore";
import { NavigationService } from "../../../src/application/NavigationService";
import { PositionUnavailableError } from "../../../src/shared/errors/PositionUnavailableError";
import { FakePositionProvider } from "../../fakes/FakePositionProvider";
import { readyHeadingState } from "../../fakes/stateFactories";
import { LYON, PARIS } from "../../fixtures/places";

const LYON_TARGET = { name: "Lyon", position: LYON };

function createNavigationContext() {
  const positions = new FakePositionProvider();
  const store = new AppStateStore();
  const service = new NavigationService(positions, store);
  return { positions, store, service };
}

it("publie chaque nouvelle position reçue du GPS", () => {
  // Arrange
  const { positions, store } = createNavigationContext();

  // Act
  positions.emit(PARIS);

  // Assert
  expect(store.getState().position).toEqual({ status: "ready", position: PARIS });
});

it("reste sans cible tant qu'aucune n'est choisie", () => {
  // Arrange
  const { positions, store } = createNavigationContext();

  // Act
  positions.emit(PARIS);

  // Assert
  expect(store.getState().navigation).toEqual({ status: "no-target" });
});

it("attend une position quand la cible est choisie avant le premier relevé GPS", () => {
  // Arrange
  const { store, service } = createNavigationContext();

  // Act
  service.setTarget(LYON_TARGET);

  // Assert
  expect(store.getState().navigation).toEqual({
    status: "awaiting-position",
    target: LYON_TARGET,
  });
});

it("guide vers la cible dès que la position est connue", () => {
  // Arrange
  const { positions, store, service } = createNavigationContext();
  positions.emit(PARIS);

  // Act
  service.setTarget(LYON_TARGET);

  // Assert
  expect(store.getState().navigation).toMatchObject({
    status: "guiding",
    relation: { distance: { meters: expect.closeTo(392_000, -4) } },
  });
});

it("recalcule la relation à chaque nouvelle position", () => {
  // Arrange
  const { positions, store, service } = createNavigationContext();
  positions.emit(PARIS);
  service.setTarget(LYON_TARGET);

  // Act
  positions.emit(LYON);

  // Assert
  expect(store.getState().navigation).toMatchObject({ relation: { distance: { meters: 0 } } });
});

it("supprime la cible sur demande", () => {
  // Arrange
  const { store, service } = createNavigationContext();
  service.setTarget(LYON_TARGET);

  // Act
  service.clearTarget();

  // Assert
  expect(store.getState().navigation).toEqual({ status: "no-target" });
});

it("remonte PositionUnavailableError quand la position est refusée", async () => {
  // Arrange
  const { positions, service } = createNavigationContext();
  positions.failOnStartWith(PositionUnavailableError.permissionDenied());

  // Act
  const starting = service.start();

  // Assert
  await expect(starting).rejects.toBeInstanceOf(PositionUnavailableError);
});

it("arrête le GPS quand le service s'arrête", async () => {
  // Arrange
  const { positions, service } = createNavigationContext();
  await service.start();

  // Act
  service.stop();

  // Assert
  expect(positions.isRunning()).toBe(false);
});

it("verrouille comme cible la direction du cap courant", () => {
  // Arrange
  const { store, service } = createNavigationContext();
  store.update({ heading: readyHeadingState(127) });

  // Act
  service.lockBearingAhead();

  // Assert
  expect(store.getState().navigation).toEqual({ status: "bearing-locked", bearingDegrees: 127 });
});

it("ne verrouille rien tant que le cap est inconnu", () => {
  // Arrange
  const { store, service } = createNavigationContext();

  // Act
  service.lockBearingAhead();

  // Assert
  expect(store.getState().navigation).toEqual({ status: "no-target" });
});

it("garde la direction verrouillée quand la position change", () => {
  // Arrange
  const { positions, store, service } = createNavigationContext();
  store.update({ heading: readyHeadingState(127) });
  service.lockBearingAhead();

  // Act
  positions.emit(PARIS);

  // Assert
  expect(store.getState().navigation).toEqual({ status: "bearing-locked", bearingDegrees: 127 });
});
