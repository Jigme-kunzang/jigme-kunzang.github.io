import { expect, it } from "vitest";
import { AppStateStore } from "../../../src/application/AppStateStore";
import { CompassApp } from "../../../src/application/CompassApp";
import { SensorPermissionDeniedError } from "../../../src/shared/errors/SensorPermissionDeniedError";
import { FakeStartable } from "../../fakes/FakeStartable";

function createAppContext() {
  const store = new AppStateStore();
  const heading = new FakeStartable();
  const camera = new FakeStartable();
  const app = new CompassApp({ store, essential: heading, optional: [camera] });
  return { store, heading, camera, app };
}

it("passe en phase « running » quand le cap démarre", async () => {
  // Arrange
  const { store, app } = createAppContext();

  // Act
  await app.start();

  // Assert
  expect(store.getState().phase).toBe("running");
});

it("passe en phase « failed » quand l'accès au capteur est refusé", async () => {
  // Arrange
  const { store, heading, app } = createAppContext();
  heading.failOnStartWith(new SensorPermissionDeniedError());

  // Act
  await app.start();

  // Assert
  expect(store.getState().phase).toBe("failed");
});

it("publie le message de l'erreur qui empêche le démarrage", async () => {
  // Arrange
  const { store, heading, app } = createAppContext();
  const error = new SensorPermissionDeniedError();
  heading.failOnStartWith(error);

  // Act
  await app.start();

  // Assert
  expect(store.getState().notices).toEqual([error.message]);
});

it("ne démarre pas les modules optionnels si le cap échoue", async () => {
  // Arrange
  const { heading, camera, app } = createAppContext();
  heading.failOnStartWith(new SensorPermissionDeniedError());

  // Act
  await app.start();

  // Assert
  expect(camera.isRunning()).toBe(false);
});

it("reste en marche quand un module optionnel échoue", async () => {
  // Arrange
  const { store, camera, app } = createAppContext();
  camera.failOnStartWith(new Error("caméra occupée"));

  // Act
  await app.start();

  // Assert
  expect(store.getState().phase).toBe("running");
});

it("publie le message d'un module optionnel en échec", async () => {
  // Arrange
  const { store, camera, app } = createAppContext();
  camera.failOnStartWith(new Error("caméra occupée"));

  // Act
  await app.start();

  // Assert
  expect(store.getState().notices).toEqual(["Erreur inattendue : caméra occupée"]);
});

it("arrête tous les modules et repasse en phase « idle » à l'arrêt", async () => {
  // Arrange
  const { store, heading, camera, app } = createAppContext();
  await app.start();

  // Act
  app.stop();

  // Assert
  expect([heading.isRunning(), camera.isRunning(), store.getState().phase]).toEqual([
    false,
    false,
    "idle",
  ]);
});

it("efface les messages affichés sur demande", async () => {
  // Arrange
  const { store, heading, app } = createAppContext();
  heading.failOnStartWith(new SensorPermissionDeniedError());
  await app.start();

  // Act
  app.dismissNotices();

  // Assert
  expect(store.getState().notices).toEqual([]);
});
