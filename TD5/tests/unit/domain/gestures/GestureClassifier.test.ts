import { expect, it } from "vitest";
import { GestureClassifier } from "../../../../src/domain/gestures/GestureClassifier";
import fist from "../../../fixtures/hands/fist.json";
import indexUp from "../../../fixtures/hands/index-up.json";
import openHand from "../../../fixtures/hands/open-hand.json";
import victory from "../../../fixtures/hands/victory.json";

it.each([
  ["main ouverte", openHand, "open-hand"],
  ["poing", fist, "fist"],
  ["index levé", indexUp, "index-up"],
])("reconnaît le geste « %s »", (_name, landmarks, expected) => {
  // Arrange
  const classifier = new GestureClassifier();

  // Act
  const gesture = classifier.classify(landmarks);

  // Assert
  expect(gesture).toBe(expected);
});

it("ne reconnaît aucun geste quand aucune main n'est détectée", () => {
  // Arrange
  const classifier = new GestureClassifier();

  // Act
  const gesture = classifier.classify([]);

  // Assert
  expect(gesture).toBe("none");
});

it("ne reconnaît aucun geste pour une forme sans commande (V de la victoire)", () => {
  // Arrange
  const classifier = new GestureClassifier();

  // Act
  const gesture = classifier.classify(victory);

  // Assert
  expect(gesture).toBe("none");
});
