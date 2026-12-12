import { expect, it } from "vitest";
import { Heading } from "../../../../src/domain/angles/Heading";
import { knownAccuracy, UNKNOWN_ACCURACY } from "../../../../src/domain/angles/HeadingAccuracy";

it("normalise un cap magnétique dans [0, 360)", () => {
  // Arrange
  const rawDegrees = 370;

  // Act
  const heading = Heading.magnetic(rawDegrees, UNKNOWN_ACCURACY);

  // Assert
  expect(heading.degrees).toBe(10);
});

it("indique qu'un cap magnétique est référencé au nord magnétique", () => {
  // Arrange
  const degrees = 90;

  // Act
  const heading = Heading.magnetic(degrees, UNKNOWN_ACCURACY);

  // Assert
  expect(heading.reference).toBe("magnetic");
});

it("passe au vrai nord en ajoutant une déclinaison positive (est)", () => {
  // Arrange
  const magnetic = Heading.magnetic(90, UNKNOWN_ACCURACY);

  // Act
  const trueHeading = magnetic.toTrueNorth(2);

  // Assert
  expect(trueHeading).toMatchObject({ degrees: 92, reference: "true" });
});

it("passe au vrai nord avec une déclinaison négative en restant dans [0, 360)", () => {
  // Arrange
  const magnetic = Heading.magnetic(1, UNKNOWN_ACCURACY);

  // Act
  const trueHeading = magnetic.toTrueNorth(-3);

  // Assert
  expect(trueHeading.degrees).toBe(358);
});

it("conserve la précision lors du passage au vrai nord", () => {
  // Arrange
  const accuracy = knownAccuracy(5);
  const magnetic = Heading.magnetic(90, accuracy);

  // Act
  const trueHeading = magnetic.toTrueNorth(2);

  // Assert
  expect(trueHeading.accuracy).toEqual(accuracy);
});

it("donne le point cardinal correspondant au cap", () => {
  // Arrange
  const heading = Heading.magnetic(135, UNKNOWN_ACCURACY);

  // Act
  const cardinal = heading.cardinal();

  // Assert
  expect(cardinal).toBe("SE");
});

it.each([
  [127.4, 127],
  [359.6, 0],
])("arrondit %d° au degré entier %d° pour l'affichage", (degrees, expected) => {
  // Arrange
  const heading = Heading.magnetic(degrees, UNKNOWN_ACCURACY);

  // Act
  const rounded = heading.roundedDegrees();

  // Assert
  expect(rounded).toBe(expected);
});
