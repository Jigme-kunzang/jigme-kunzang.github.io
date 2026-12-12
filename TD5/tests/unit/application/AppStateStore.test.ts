import { expect, it, vi } from "vitest";
import { INITIAL_APP_STATE } from "../../../src/application/AppState";
import { AppStateStore } from "../../../src/application/AppStateStore";
import { readyHeadingState } from "../../fakes/stateFactories";

it("renvoie l'état initial avant toute mise à jour", () => {
  // Arrange
  const store = new AppStateStore();

  // Act
  const state = store.getState();

  // Assert
  expect(state).toEqual(INITIAL_APP_STATE);
});

it("notifie les abonnés avec le nouvel état lors d'une mise à jour", () => {
  // Arrange
  const store = new AppStateStore();
  const listener = vi.fn();
  store.subscribe(listener);

  // Act
  store.update({ heading: readyHeadingState(90) });

  // Assert
  expect(listener).toHaveBeenCalledWith(store.getState());
});

it("ne modifie pas l'état précédent lors d'une mise à jour", () => {
  // Arrange
  const store = new AppStateStore();
  const previous = store.getState();

  // Act
  store.update({ heading: readyHeadingState(90) });

  // Assert
  expect(previous.heading).toEqual({ status: "waiting" });
});

it("produit un état figé que l'on ne peut pas modifier directement", () => {
  // Arrange
  const store = new AppStateStore();

  // Act
  const state = store.getState();

  // Assert
  expect(Object.isFrozen(state)).toBe(true);
});

it("ne notifie plus un abonné après son désabonnement", () => {
  // Arrange
  const store = new AppStateStore();
  const listener = vi.fn();
  const unsubscribe = store.subscribe(listener);

  // Act
  unsubscribe();
  store.update({ heading: readyHeadingState(90) });

  // Assert
  expect(listener).not.toHaveBeenCalled();
});
