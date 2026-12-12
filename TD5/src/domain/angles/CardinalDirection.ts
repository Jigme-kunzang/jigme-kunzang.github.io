import { normalizeDegrees } from "./angleMath";

const CARDINAL_DIRECTIONS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSO",
  "SO",
  "OSO",
  "O",
  "ONO",
  "NO",
  "NNO",
] as const;

export type CardinalDirection = (typeof CARDINAL_DIRECTIONS)[number];

const SECTOR_WIDTH_DEGREES = 360 / CARDINAL_DIRECTIONS.length;

export function cardinalFromDegrees(degrees: number): CardinalDirection {
  const sector = Math.round(normalizeDegrees(degrees) / SECTOR_WIDTH_DEGREES);
  return CARDINAL_DIRECTIONS[sector % CARDINAL_DIRECTIONS.length] ?? "N";
}
