import type { GeoPosition } from "./GeoPosition";

export interface NavigationTarget {
  readonly name: string;
  readonly position: GeoPosition;
}
