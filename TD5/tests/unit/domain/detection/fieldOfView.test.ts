import { expect, it } from "vitest";
import { horizontalFovOf } from "../../../../src/domain/detection/fieldOfView";

it("garde le champ du grand côté quand l'image est en paysage", () => {
  // Arrange
  const landscape = { widthPixels: 640, heightPixels: 480 };

  // Act
  const fov = horizontalFovOf(landscape, 63);

  // Assert
  expect(fov).toBeCloseTo(63, 6);
});

it("réduit le champ horizontal quand l'image est en portrait", () => {
  // Arrange
  const portrait = { widthPixels: 500, heightPixels: 1000 };

  // Act
  const fov = horizontalFovOf(portrait, 90);

  // Assert
  expect(fov).toBeCloseTo(53.13, 2);
});
