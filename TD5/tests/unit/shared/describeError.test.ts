import { expect, it } from "vitest";
import { describeError } from "../../../src/shared/errors/describeError";
import { SensorUnavailableError } from "../../../src/shared/errors/SensorUnavailableError";

it("reprend tel quel le message d'une erreur de l'application", () => {
  // Arrange
  const error = new SensorUnavailableError();

  // Act
  const message = describeError(error);

  // Assert
  expect(message).toBe(error.message);
});

it("préfixe le message d'une erreur inattendue", () => {
  // Arrange
  const error = new TypeError("x is undefined");

  // Act
  const message = describeError(error);

  // Assert
  expect(message).toBe("Erreur inattendue : x is undefined");
});

it("décrit une valeur levée qui n'est pas une erreur", () => {
  // Arrange
  const thrown = "panne";

  // Act
  const message = describeError(thrown);

  // Assert
  expect(message).toBe("Erreur inattendue : panne");
});
