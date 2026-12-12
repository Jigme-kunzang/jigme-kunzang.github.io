import type { CardinalDirection } from "../angles/CardinalDirection";

export interface BoundingBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface DetectedObject {
  readonly label: string;
  readonly score: number;
  readonly box: BoundingBox;
}

export interface FrameSize {
  readonly widthPixels: number;
  readonly heightPixels: number;
}

export interface FrameDetections {
  readonly frame: FrameSize;
  readonly objects: readonly DetectedObject[];
}

export interface LocatedObject {
  readonly label: string;
  readonly score: number;
  readonly bearingDegrees: number;
  readonly cardinal: CardinalDirection;
}
