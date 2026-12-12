import "leaflet/dist/leaflet.css";
import * as leaflet from "leaflet";
import type { AppState, NavigationState, PositionState } from "../../application/AppState";
import type { AppStateStore } from "../../application/AppStateStore";
import { GeoPosition } from "../../domain/geo/GeoPosition";
import type { NavigationTarget } from "../../domain/geo/NavigationTarget";
import { visionCone } from "../../domain/geo/visionCone";
import { createElement } from "../dom";

export interface TargetPicker {
  setTarget(target: NavigationTarget): void;
  clearTarget(): void;
}

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const PICKED_TARGET_NAME = "Point choisi";
const FOLLOW_ZOOM = 16;
const CONE_SHAPE = { halfAngleDegrees: 25, rangeMeters: 120 };

function toLatLng(position: GeoPosition): leaflet.LatLngTuple {
  return [position.latitude, position.longitude];
}

export class MiniMapView {
  private readonly root = createElement("section", "mini-map");
  private readonly mapElement = createElement("div", "mini-map__map");
  private readonly toggleButton = createElement("button", "mini-map__toggle", "Agrandir");
  private readonly clearButton = createElement("button", "mini-map__clear", "Effacer la cible");
  private readonly leafletMap = leaflet.map(this.mapElement, { zoomControl: false });
  private readonly positionMarker = leaflet.circleMarker([0, 0], { radius: 7, color: "#0a84ff" });
  private readonly targetMarker = leaflet.circleMarker([0, 0], { radius: 8, color: "#ff3b30" });
  private readonly cone = leaflet.polygon([], { color: "#ffd400", weight: 1, fillOpacity: 0.3 });
  private renderedState: Partial<AppState> = {};
  private renderedConeKey = "";

  constructor(
    private readonly container: HTMLElement,
    private readonly store: AppStateStore,
    private readonly targets: TargetPicker,
  ) {}

  show(): void {
    this.root.append(this.mapElement, this.toggleButton, this.clearButton);
    this.container.append(this.root);
    this.leafletMap.setView([46.6, 2.4], 5);
    leaflet.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(this.leafletMap);
    this.listenToUser();
    this.store.subscribe((state) => this.render(state));
  }

  private listenToUser(): void {
    this.toggleButton.type = "button";
    this.clearButton.type = "button";
    this.toggleButton.addEventListener("click", () => this.toggleExpanded());
    this.clearButton.addEventListener("click", () => this.targets.clearTarget());
    this.leafletMap.on("click", (event: leaflet.LeafletMouseEvent) => this.pickTarget(event));
  }

  private toggleExpanded(): void {
    const expanded = this.root.classList.toggle("mini-map--expanded");
    this.toggleButton.textContent = expanded ? "Réduire" : "Agrandir";
    this.leafletMap.invalidateSize();
  }

  private pickTarget(event: leaflet.LeafletMouseEvent): void {
    if (!this.root.classList.contains("mini-map--expanded")) return;
    const { lat, lng } = event.latlng.wrap();
    this.targets.setTarget({ name: PICKED_TARGET_NAME, position: GeoPosition.of(lat, lng) });
  }

  private render(state: AppState): void {
    if (state.position !== this.renderedState.position) this.renderPosition(state.position);
    if (state.heading !== this.renderedState.heading) this.renderCone(state);
    if (state.navigation !== this.renderedState.navigation) this.renderTarget(state.navigation);
    this.renderedState = state;
  }

  private renderPosition(positionState: PositionState): void {
    if (positionState.status !== "ready") return;
    const latLng = toLatLng(positionState.position);
    this.positionMarker.setLatLng(latLng).addTo(this.leafletMap);
    if (this.renderedState.position?.status !== "ready")
      this.leafletMap.setView(latLng, FOLLOW_ZOOM);
  }

  private renderCone({ position, heading }: AppState): void {
    if (position.status !== "ready" || heading.status !== "ready") return;
    const { latitude, longitude } = position.position;
    const coneKey = `${latitude},${longitude},${heading.heading.roundedDegrees()}`;
    if (coneKey === this.renderedConeKey) return;
    this.renderedConeKey = coneKey;
    const cone = visionCone(position.position, heading.heading.degrees, CONE_SHAPE);
    this.cone.setLatLngs(cone.map(toLatLng)).addTo(this.leafletMap);
  }

  private renderTarget(navigation: NavigationState): void {
    this.clearButton.hidden = navigation.status === "no-target";
    if (navigation.status === "no-target" || navigation.status === "bearing-locked") {
      this.targetMarker.remove();
      return;
    }
    this.targetMarker.setLatLng(toLatLng(navigation.target.position)).addTo(this.leafletMap);
  }
}
