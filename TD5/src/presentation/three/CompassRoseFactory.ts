import {
  BufferGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  type Sprite,
  type Vector3,
} from "three";
import { pointAtBearing } from "./placement";
import { createTextSprite } from "./textSprite";

export const COMPASS_ROSE_RADIUS = 3;

const RING_HALF_WIDTH = 0.04;
const TICK_STEP_DEGREES = 5;
const MAJOR_TICK_STEP_DEGREES = 30;
const MAJOR_TICK_LENGTH = 0.3;
const MINOR_TICK_LENGTH = 0.12;
const LABEL_HEIGHT = 0.25;
const NORTH_COLOR = "#ff3b30";

const CARDINAL_LABELS = [
  { text: "N", bearing: 0, color: NORTH_COLOR },
  { text: "E", bearing: 90, color: "#ffffff" },
  { text: "S", bearing: 180, color: "#ffffff" },
  { text: "O", bearing: 270, color: "#ffffff" },
] as const;

function createRing(): Mesh {
  const geometry = new RingGeometry(
    COMPASS_ROSE_RADIUS - RING_HALF_WIDTH,
    COMPASS_ROSE_RADIUS + RING_HALF_WIDTH,
    128,
  );
  geometry.rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
  material.side = DoubleSide;
  return new Mesh(geometry, material);
}

function tickEndpoints(bearing: number): Vector3[] {
  const isMajor = bearing % MAJOR_TICK_STEP_DEGREES === 0;
  const length = isMajor ? MAJOR_TICK_LENGTH : MINOR_TICK_LENGTH;
  return [
    pointAtBearing(bearing, COMPASS_ROSE_RADIUS - length),
    pointAtBearing(bearing, COMPASS_ROSE_RADIUS),
  ];
}

function createTicks(): LineSegments {
  const bearings = Array.from({ length: 360 / TICK_STEP_DEGREES }, (_, i) => i * TICK_STEP_DEGREES);
  const geometry = new BufferGeometry().setFromPoints(bearings.flatMap(tickEndpoints));
  return new LineSegments(geometry, new LineBasicMaterial({ color: 0xffffff }));
}

function createCardinalLabels(): Sprite[] {
  return CARDINAL_LABELS.map(({ text, bearing, color }) => {
    const sprite = createTextSprite(text, { color, size: 0.7 });
    sprite.position.copy(pointAtBearing(bearing, COMPASS_ROSE_RADIUS + 0.45, LABEL_HEIGHT));
    return sprite;
  });
}

function createDegreeLabels(): Sprite[] {
  const bearings = [30, 60, 120, 150, 210, 240, 300, 330];
  return bearings.map((bearing) => {
    const sprite = createTextSprite(String(bearing), { color: "#ffffff", size: 0.45 });
    sprite.position.copy(pointAtBearing(bearing, COMPASS_ROSE_RADIUS + 0.4, LABEL_HEIGHT));
    return sprite;
  });
}

export function createCompassRose(): Group {
  const rose = new Group();
  rose.add(createRing(), createTicks(), ...createCardinalLabels(), ...createDegreeLabels());
  return rose;
}
