import * as geomagnetism from "geomagnetism";
import type { GeoPosition } from "../../domain/geo/GeoPosition";
import type { DeclinationProvider } from "../../ports/DeclinationProvider";

export class WmmDeclinationProvider implements DeclinationProvider {
  private readonly worldMagneticModel = geomagnetism.model(new Date(), {
    allowOutOfBoundsModel: true,
  });
  private readonly declinationByPosition = new WeakMap<GeoPosition, number>();

  declinationAt(position: GeoPosition): number {
    const cached = this.declinationByPosition.get(position);
    if (cached !== undefined) return cached;
    const point = this.worldMagneticModel.point([position.latitude, position.longitude]);
    this.declinationByPosition.set(position, point.decl);
    return point.decl;
  }
}
