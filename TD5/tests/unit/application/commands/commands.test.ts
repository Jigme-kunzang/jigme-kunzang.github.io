import { expect, it, vi } from "vitest";
import { AppStateStore } from "../../../../src/application/AppStateStore";
import { createAppCommands } from "../../../../src/application/commands/appCommands";
import { ClearTargetCommand } from "../../../../src/application/commands/ClearTargetCommand";
import { LockTargetAheadCommand } from "../../../../src/application/commands/LockTargetAheadCommand";
import { RecalibrateCommand } from "../../../../src/application/commands/RecalibrateCommand";
import { TogglePauseCommand } from "../../../../src/application/commands/TogglePauseCommand";

it("met l'application en pause", () => {
  // Arrange
  const store = new AppStateStore();
  const command = new TogglePauseCommand(store);

  // Act
  command.execute();

  // Assert
  expect(store.getState().paused).toBe(true);
});

it("reprend l'application quand elle était en pause", () => {
  // Arrange
  const store = new AppStateStore();
  const command = new TogglePauseCommand(store);
  command.execute();

  // Act
  command.execute();

  // Assert
  expect(store.getState().paused).toBe(false);
});

it("verrouille la direction droit devant via la navigation", () => {
  // Arrange
  const navigation = { lockBearingAhead: vi.fn() };
  const command = new LockTargetAheadCommand(navigation);

  // Act
  command.execute();

  // Assert
  expect(navigation.lockBearingAhead).toHaveBeenCalledOnce();
});

it("relance la calibration du cap", () => {
  // Arrange
  const heading = { recalibrate: vi.fn() };
  const command = new RecalibrateCommand(heading);

  // Act
  command.execute();

  // Assert
  expect(heading.recalibrate).toHaveBeenCalledOnce();
});

it("efface la cible de navigation", () => {
  // Arrange
  const navigation = { clearTarget: vi.fn() };
  const command = new ClearTargetCommand(navigation);

  // Act
  command.execute();

  // Assert
  expect(navigation.clearTarget).toHaveBeenCalledOnce();
});

it("partage entre gestes et voix des commandes reliées aux bons services", () => {
  // Arrange
  const store = new AppStateStore();
  const heading = { recalibrate: vi.fn() };
  const navigation = { lockBearingAhead: vi.fn(), clearTarget: vi.fn() };
  const commands = createAppCommands({ store, heading, navigation });

  // Act
  Object.values(commands).forEach((command) => command.execute());

  // Assert
  expect([
    store.getState().paused,
    heading.recalibrate.mock.calls.length,
    navigation.lockBearingAhead.mock.calls.length,
    navigation.clearTarget.mock.calls.length,
  ]).toEqual([true, 1, 1, 1]);
});
