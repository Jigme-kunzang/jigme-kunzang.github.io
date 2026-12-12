import { expect, it } from "vitest";
import type { Gesture } from "../../../../src/domain/gestures/Gesture";
import { GestureStabilizer } from "../../../../src/domain/gestures/GestureStabilizer";

function pushAll(stabilizer: GestureStabilizer, gestures: readonly Gesture[]): void {
  gestures.forEach((gesture) => stabilizer.push(gesture));
}

it("ne valide pas un geste vu moins de N images de suite", () => {
  // Arrange
  const stabilizer = new GestureStabilizer({ requiredFrames: 3 });

  // Act
  pushAll(stabilizer, ["fist", "fist"]);

  // Assert
  expect(stabilizer.stableGesture()).toBe("none");
});

it("valide un geste vu N images identiques de suite", () => {
  // Arrange
  const stabilizer = new GestureStabilizer({ requiredFrames: 3 });

  // Act
  pushAll(stabilizer, ["fist", "fist", "fist"]);

  // Assert
  expect(stabilizer.stableGesture()).toBe("fist");
});

it("repart de zéro quand un geste différent apparaît", () => {
  // Arrange
  const stabilizer = new GestureStabilizer({ requiredFrames: 3 });

  // Act
  pushAll(stabilizer, ["fist", "fist", "open-hand", "fist", "fist"]);

  // Assert
  expect(stabilizer.stableGesture()).toBe("none");
});

it("refuse un nombre d'images requis inférieur à 1", () => {
  // Arrange
  const create = () => new GestureStabilizer({ requiredFrames: 0 });

  // Act
  const act = create;

  // Assert
  expect(act).toThrow(RangeError);
});

it("garde le geste stable malgré une image isolée mal reconnue", () => {
  // Arrange
  const stabilizer = new GestureStabilizer({ requiredFrames: 3 });
  pushAll(stabilizer, ["open-hand", "open-hand", "open-hand"]);

  // Act
  stabilizer.push("none");

  // Assert
  expect(stabilizer.stableGesture()).toBe("open-hand");
});

it("passe au nouveau geste une fois qu'il est vu N images de suite", () => {
  // Arrange
  const stabilizer = new GestureStabilizer({ requiredFrames: 2 });
  pushAll(stabilizer, ["open-hand", "open-hand"]);

  // Act
  pushAll(stabilizer, ["fist", "fist"]);

  // Assert
  expect(stabilizer.stableGesture()).toBe("fist");
});

it("oublie le geste stable après une remise à zéro", () => {
  // Arrange
  const stabilizer = new GestureStabilizer({ requiredFrames: 2 });
  pushAll(stabilizer, ["fist", "fist"]);

  // Act
  stabilizer.reset();

  // Assert
  expect(stabilizer.stableGesture()).toBe("none");
});
