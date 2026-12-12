import { expect, it } from "vitest";
import { spokenCardinal } from "../../../../src/domain/angles/spokenCardinal";

it.each([
  ["N", "nord"],
  ["SE", "sud-est"],
  ["NNO", "nord-nord-ouest"],
  ["O", "ouest"],
] as const)("prononce %s « %s »", (cardinal, expected) => {
  // Arrange
  const direction = cardinal;

  // Act
  const spoken = spokenCardinal(direction);

  // Assert
  expect(spoken).toBe(expected);
});
