import type { Object3D } from "three";
import type { AppState } from "../../application/AppState";

export interface SceneLayer {
  readonly object: Object3D;
  update(state: AppState): void;
}
