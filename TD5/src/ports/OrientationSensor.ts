import type { HeadingAccuracy } from "../domain/angles/HeadingAccuracy";

/** Raw orientation sample, in degrees, as produced by the device. */
export interface OrientationReading {
  /** Clockwise angle from magnetic north to the top of the device, before screen correction. */
  readonly compassHeading: number;
  readonly accuracy: HeadingAccuracy;
  /** Front-to-back tilt (90° when the phone is held upright). */
  readonly beta: number;
  /** Left-to-right tilt. */
  readonly gamma: number;
  /** Current `screen.orientation.angle` (0, 90, 180 or 270). */
  readonly screenAngle: number;
}

export type ReadingListener = (reading: OrientationReading) => void;

/**
 * Source of device orientation readings (real sensor or simulation).
 *
 * @example
 * sensor.onReading((reading) => service.update(reading));
 * await sensor.start(); // from a click handler on iOS
 */
export interface OrientationSensor {
  /**
   * Asks for permission if needed and starts emitting readings.
   * @throws SensorPermissionDeniedError when the user refuses access.
   * @throws SensorUnavailableError when no absolute heading is available.
   */
  start(): Promise<void>;
  /** Stops emitting readings and removes every browser listener. */
  stop(): void;
  /** Registers a listener called for each reading; never called with null. */
  onReading(listener: ReadingListener): void;
}
