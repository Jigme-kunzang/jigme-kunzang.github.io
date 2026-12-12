import type { GeoPosition } from "../domain/geo/GeoPosition";

export type PositionListener = (position: GeoPosition) => void;

/**
 * Source of the user's geographic position (GPS).
 *
 * @example
 * positions.onPosition((position) => navigation.update(position));
 * await positions.start();
 */
export interface PositionProvider {
  /**
   * Starts watching the position; resolves on the first fix.
   * @throws PositionUnavailableError when access is refused or no fix is found.
   */
  start(): Promise<void>;
  /** Stops watching the position. */
  stop(): void;
  /** Registers a listener called with each new position; never called with null. */
  onPosition(listener: PositionListener): void;
}
