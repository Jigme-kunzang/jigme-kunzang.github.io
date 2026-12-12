import { expect, it, vi } from "vitest";
import { AppStateStore } from "../../../src/application/AppStateStore";
import type { Command } from "../../../src/application/commands/Command";
import { VoiceCommandService } from "../../../src/application/VoiceCommandService";
import type { VoiceAction } from "../../../src/domain/voice/parseVoiceCommand";
import { VoiceUnavailableError } from "../../../src/shared/errors/VoiceUnavailableError";
import { FakeSpeechOutput } from "../../fakes/FakeSpeechOutput";
import { FakeSpeechRecognizer } from "../../fakes/FakeSpeechRecognizer";
import { readyHeadingState } from "../../fakes/stateFactories";
import { NAMED_PLACES, TOUR_EIFFEL } from "../../fixtures/namedPlaces";

function createVoiceContext() {
  const recognizer = new FakeSpeechRecognizer();
  const speech = new FakeSpeechOutput();
  const store = new AppStateStore();
  const navigation = { setTarget: vi.fn() };
  const pauseCommand = { execute: vi.fn() };
  const commands = new Map<VoiceAction, Command>([["toggle-pause", pauseCommand]]);
  const places = NAMED_PLACES;
  const service = new VoiceCommandService({
    recognizer,
    speech,
    store,
    navigation,
    commands,
    places,
  });
  return { recognizer, speech, store, navigation, pauseCommand, service };
}

it("fixe la cible nommée à voix haute", async () => {
  // Arrange
  const { recognizer, navigation, service } = createVoiceContext();
  recognizer.respondWith("Cible tour Eiffel");

  // Act
  await service.listen();

  // Assert
  expect(navigation.setTarget).toHaveBeenCalledWith(TOUR_EIFFEL);
});

it("exécute la commande associée à la phrase entendue", async () => {
  // Arrange
  const { recognizer, pauseCommand, service } = createVoiceContext();
  recognizer.respondWith("pause");

  // Act
  await service.listen();

  // Assert
  expect(pauseCommand.execute).toHaveBeenCalledOnce();
});

it("annonce le cap et le point cardinal à voix haute", async () => {
  // Arrange
  const { recognizer, speech, store, service } = createVoiceContext();
  store.update({ heading: readyHeadingState(127) });
  recognizer.respondWith("Quel est le cap ?");

  // Act
  await service.listen();

  // Assert
  expect(speech.spoken()).toEqual(["Cap 127 degrés, sud-est."]);
});

it("annonce que le cap est inconnu tant que le capteur n'a rien donné", async () => {
  // Arrange
  const { recognizer, speech, service } = createVoiceContext();
  recognizer.respondWith("cap");

  // Act
  await service.listen();

  // Assert
  expect(speech.spoken()).toEqual(["Cap inconnu pour l'instant."]);
});

it("répond que le lieu est inconnu en citant les lieux connus", async () => {
  // Arrange
  const { recognizer, speech, service } = createVoiceContext();
  recognizer.respondWith("Cible Montmartre");

  // Act
  await service.listen();

  // Assert
  expect(speech.spoken()).toEqual([
    "Lieu inconnu : montmartre. Lieux connus : Tour Eiffel, Notre-Dame, Sacré-Cœur.",
  ]);
});

it("répond qu'il n'a pas compris une phrase sans commande", async () => {
  // Arrange
  const { recognizer, speech, service } = createVoiceContext();
  recognizer.respondWith("Bonjour");

  // Act
  await service.listen();

  // Assert
  expect(speech.spoken()).toEqual([
    "Je n'ai pas compris « Bonjour ». Dites par exemple « cap » ou « cible tour Eiffel ».",
  ]);
});

it("répond qu'il n'a rien entendu", async () => {
  // Arrange
  const { speech, service } = createVoiceContext();

  // Act
  await service.listen();

  // Assert
  expect(speech.spoken()).toEqual(["Je n'ai rien entendu."]);
});

it("affiche dans l'état la réponse prononcée", async () => {
  // Arrange
  const { recognizer, store, service } = createVoiceContext();
  recognizer.respondWith("Cible tour Eiffel");

  // Act
  await service.listen();

  // Assert
  expect(store.getState().voice).toEqual({ status: "answered", reply: "Cible : Tour Eiffel." });
});

it("passe en écoute pendant la reconnaissance", () => {
  // Arrange
  const { recognizer, store, service } = createVoiceContext();
  recognizer.holdResponses();

  // Act
  void service.listen();

  // Assert
  expect(store.getState().voice).toEqual({ status: "listening" });
});

it("n'ouvre pas une seconde écoute pendant la première", () => {
  // Arrange
  const { recognizer, service } = createVoiceContext();
  recognizer.holdResponses();
  void service.listen();

  // Act
  void service.listen();

  // Assert
  expect(recognizer.listenCalls()).toBe(1);
});

it("prévient l'utilisateur et repasse au repos quand le micro est refusé", async () => {
  // Arrange
  const { recognizer, store, service } = createVoiceContext();
  const error = VoiceUnavailableError.permissionDenied();
  recognizer.failWith(error);

  // Act
  await service.listen();

  // Assert
  expect([store.getState().voice, store.getState().notices]).toEqual([
    { status: "idle" },
    [error.message],
  ]);
});
