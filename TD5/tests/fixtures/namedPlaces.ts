import { GeoPosition } from "../../src/domain/geo/GeoPosition";
import type { NavigationTarget } from "../../src/domain/geo/NavigationTarget";

export const TOUR_EIFFEL: NavigationTarget = {
  name: "Tour Eiffel",
  position: GeoPosition.of(48.8584, 2.2945),
};

export const NOTRE_DAME: NavigationTarget = {
  name: "Notre-Dame",
  position: GeoPosition.of(48.853, 2.3499),
};

export const SACRE_COEUR: NavigationTarget = {
  name: "Sacré-Cœur",
  position: GeoPosition.of(48.8867, 2.3431),
};

export const NAMED_PLACES: readonly NavigationTarget[] = [TOUR_EIFFEL, NOTRE_DAME, SACRE_COEUR];
