import { expect, it } from "vitest";
import { parseVoiceCommand } from "../../../../src/domain/voice/parseVoiceCommand";
import { NAMED_PLACES, NOTRE_DAME, SACRE_COEUR, TOUR_EIFFEL } from "../../../fixtures/namedPlaces";

it.each([
  ["Quel est le cap ?", "announce-heading"],
  ["Pause", "toggle-pause"],
  ["Reprends", "toggle-pause"],
  ["Verrouille la direction", "lock-ahead"],
  ["Recalibre la boussole", "recalibrate"],
  ["Efface la cible", "clear-target"],
] as const)("comprend « %s » comme l'action %s", (sentence, action) => {
  // Arrange
  const transcript = sentence;

  // Act
  const intent = parseVoiceCommand(transcript, NAMED_PLACES);

  // Assert
  expect(intent).toEqual({ kind: "action", action });
});

it.each([
  ["Cible tour Eiffel", TOUR_EIFFEL],
  ["cible la Tour-Eiffel", TOUR_EIFFEL],
  ["Cible Eiffel", TOUR_EIFFEL],
  ["Emmène-moi à Notre Dame", NOTRE_DAME],
  ["Va au Sacré-Cœur", SACRE_COEUR],
])("comprend « %s » comme une cible nommée", (sentence, target) => {
  // Arrange
  const transcript = sentence;

  // Act
  const intent = parseVoiceCommand(transcript, NAMED_PLACES);

  // Assert
  expect(intent).toEqual({ kind: "go-to", target });
});

it("signale un lieu inconnu en gardant le nom entendu", () => {
  // Arrange
  const transcript = "Cible Montmartre";

  // Act
  const intent = parseVoiceCommand(transcript, NAMED_PLACES);

  // Assert
  expect(intent).toEqual({ kind: "unknown-place", spokenName: "montmartre" });
});

it("signale une phrase sans commande en gardant la phrase entendue", () => {
  // Arrange
  const transcript = " Bonjour ! ";

  // Act
  const intent = parseVoiceCommand(transcript, NAMED_PLACES);

  // Assert
  expect(intent).toEqual({ kind: "not-understood", transcript: "Bonjour !" });
});

it("signale le silence quand rien n'a été entendu", () => {
  // Arrange
  const transcript = "  ";

  // Act
  const intent = parseVoiceCommand(transcript, NAMED_PLACES);

  // Assert
  expect(intent).toEqual({ kind: "silence" });
});
