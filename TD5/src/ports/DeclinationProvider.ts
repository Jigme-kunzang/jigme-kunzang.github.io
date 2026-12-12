import type { GeoPosition } from "../domain/geo/GeoPosition";

/**
 * Magnetic declination model, used to turn a magnetic heading into a true-north heading.
 *
 * @example
 * const trueHeading = heading.toTrueNorth(declination.declinationAt(position));
 */
export interface DeclinationProvider {
  /** Declination in degrees at this position, east positive; always a finite number. */
  declinationAt(position: GeoPosition): number;
}
