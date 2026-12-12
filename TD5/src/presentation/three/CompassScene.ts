import { Group, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import type { AppState } from "../../application/AppState";
import type { AppStateStore } from "../../application/AppStateStore";
import { toRadians } from "../../domain/angles/angleMath";
import { createCompassRose } from "./CompassRoseFactory";
import { disposeObject } from "./disposeObject";
import type { SceneLayer } from "./SceneLayer";
import { RenderingUnavailableError } from "../../shared/errors/RenderingUnavailableError";

const ROSE_HEIGHT_BELOW_EYES = 1.4;
const MAX_PIXEL_RATIO = 2;

export interface CompassSceneDeps {
  readonly container: HTMLElement;
  readonly store: AppStateStore;
  readonly verticalFovDegrees: number;
  readonly layers: readonly SceneLayer[];
}

function createRenderer(): WebGLRenderer {
  try {
    return new WebGLRenderer({ alpha: true, antialias: true });
  } catch (error) {
    throw new RenderingUnavailableError(error);
  }
}

export class CompassScene {
  private readonly renderer = createRenderer();
  private readonly labelRenderer = new CSS2DRenderer();
  private readonly scene = new Scene();
  private readonly worldFrame = new Group();
  private readonly camera: PerspectiveCamera;
  private readonly handleResize = () => this.resize();

  constructor(private readonly deps: CompassSceneDeps) {
    this.camera = new PerspectiveCamera(deps.verticalFovDegrees, 1, 0.1, 100);
    this.camera.rotation.order = "YXZ";
    this.worldFrame.position.y = -ROSE_HEIGHT_BELOW_EYES;
    this.worldFrame.add(createCompassRose(), ...deps.layers.map((layer) => layer.object));
    this.scene.add(this.worldFrame);
  }

  start(): void {
    const canvas = this.renderer.domElement;
    canvas.className = "scene-canvas";
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    this.labelRenderer.domElement.className = "label-layer";
    this.deps.container.append(canvas, this.labelRenderer.domElement);
    this.resize();
    window.addEventListener("resize", this.handleResize);
    this.renderer.setAnimationLoop(() => this.renderFrame());
  }

  stop(): void {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener("resize", this.handleResize);
    disposeObject(this.scene);
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labelRenderer.domElement.remove();
  }

  private resize(): void {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }

  private renderFrame(): void {
    const state = this.deps.store.getState();
    this.orient(state);
    this.deps.layers.forEach((layer) => layer.update(state));
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }

  private orient(state: AppState): void {
    if (state.heading.status !== "ready") return;
    const { heading, tilt } = state.heading;
    this.worldFrame.rotation.y = toRadians(heading.degrees);
    this.camera.rotation.x = toRadians(tilt.pitchDegrees);
    this.camera.rotation.z = toRadians(tilt.rollDegrees);
  }
}
