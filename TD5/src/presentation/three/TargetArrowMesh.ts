import { ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import type { AppState, NavigationState } from "../../application/AppState";
import { toRadians } from "../../domain/angles/angleMath";
import { pointAtBearing } from "./placement";
import type { SceneLayer } from "./SceneLayer";

const ARROW_COLOR = 0xffd400;
const DISTANCE_AHEAD = 2.4;
const HEIGHT_ABOVE_ROSE = 0.35;
const HEAD_LENGTH = 0.35;
const SHAFT_LENGTH = 0.4;

function createArrowShape(): Group {
  const material = new MeshBasicMaterial({ color: ARROW_COLOR });
  const head = new Mesh(new ConeGeometry(0.17, HEAD_LENGTH, 24), material);
  const shaft = new Mesh(new CylinderGeometry(0.05, 0.05, SHAFT_LENGTH, 16), material);
  head.position.y = SHAFT_LENGTH / 2 + HEAD_LENGTH / 2;
  const arrow = new Group();
  arrow.add(head, shaft);
  arrow.rotation.x = -Math.PI / 2;
  return arrow;
}

function guidanceBearings(navigation: NavigationState): readonly number[] {
  if (navigation.status === "guiding") return [navigation.relation.bearingDegrees];
  if (navigation.status === "bearing-locked") return [navigation.bearingDegrees];
  return [];
}

export class TargetArrowMesh implements SceneLayer {
  readonly object = new Group();

  constructor() {
    this.object.add(createArrowShape());
    this.object.visible = false;
  }

  update({ navigation, heading }: AppState): void {
    const [bearingDegrees] = guidanceBearings(navigation);
    this.object.visible = bearingDegrees !== undefined && heading.status === "ready";
    if (bearingDegrees === undefined || heading.status !== "ready") return;
    const aheadDegrees = heading.heading.degrees;
    this.object.position.copy(pointAtBearing(aheadDegrees, DISTANCE_AHEAD, HEIGHT_ABOVE_ROSE));
    this.object.rotation.y = -toRadians(bearingDegrees);
  }
}
