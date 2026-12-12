import type { GeoPosition } from "../domain/geo/GeoPosition";
import type { NavigationTarget } from "../domain/geo/NavigationTarget";
import { TargetRelation } from "../domain/geo/TargetRelation";
import type { PositionProvider } from "../ports/PositionProvider";
import type { NavigationState, PositionState } from "./AppState";
import type { AppStateStore } from "./AppStateStore";
import type { Startable } from "./Startable";

const NO_TARGET: NavigationState = { status: "no-target" };

function followPosition(navigation: NavigationState, position: PositionState): NavigationState {
  if (navigation.status === "no-target" || navigation.status === "bearing-locked") {
    return navigation;
  }
  return navigationTo(navigation.target, position);
}

function navigationTo(target: NavigationTarget, position: PositionState): NavigationState {
  if (position.status !== "ready") return { status: "awaiting-position", target };
  const relation = TargetRelation.between(position.position, target.position);
  return { status: "guiding", target, relation };
}

export class NavigationService implements Startable {
  constructor(
    private readonly positions: PositionProvider,
    private readonly store: AppStateStore,
  ) {
    positions.onPosition((position) => this.update(position));
  }

  start(): Promise<void> {
    return this.positions.start();
  }

  stop(): void {
    this.positions.stop();
  }

  update(position: GeoPosition): void {
    const positionState: PositionState = { status: "ready", position };
    const navigation = followPosition(this.store.getState().navigation, positionState);
    this.store.update({ position: positionState, navigation });
  }

  setTarget(target: NavigationTarget): void {
    this.store.update({ navigation: navigationTo(target, this.store.getState().position) });
  }

  lockBearingAhead(): void {
    const { heading } = this.store.getState();
    if (heading.status !== "ready") return;
    this.store.update({
      navigation: { status: "bearing-locked", bearingDegrees: heading.heading.degrees },
    });
  }

  clearTarget(): void {
    this.store.update({ navigation: NO_TARGET });
  }
}
