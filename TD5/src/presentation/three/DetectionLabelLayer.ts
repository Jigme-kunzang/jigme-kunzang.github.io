import { Group } from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import type { AppState } from "../../application/AppState";
import type { LocatedObject } from "../../domain/detection/DetectedObject";
import { createElement } from "../dom";
import { frenchLabelOf } from "./cocoLabels";
import { pointAtBearing } from "./placement";
import type { SceneLayer } from "./SceneLayer";

const LABEL_DISTANCE = 2.6;
const LABEL_HEIGHT_ABOVE_ROSE = 1.25;

function labelText(detection: LocatedObject): string {
  const degrees = Math.round(detection.bearingDegrees) % 360;
  return `${frenchLabelOf(detection.label)} · ${degrees}° ${detection.cardinal}`;
}

function createLabel(detection: LocatedObject): CSS2DObject {
  const label = new CSS2DObject(createElement("div", "detection-label", labelText(detection)));
  label.position.copy(
    pointAtBearing(detection.bearingDegrees, LABEL_DISTANCE, LABEL_HEIGHT_ABOVE_ROSE),
  );
  return label;
}

export class DetectionLabelLayer implements SceneLayer {
  readonly object = new Group();
  private renderedDetections: readonly LocatedObject[] = [];

  update({ detections }: AppState): void {
    if (detections === this.renderedDetections) return;
    this.renderedDetections = detections;
    this.object.clear();
    detections.forEach((detection) => this.object.add(createLabel(detection)));
  }
}
