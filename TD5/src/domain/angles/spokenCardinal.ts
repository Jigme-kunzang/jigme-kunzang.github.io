import type { CardinalDirection } from "./CardinalDirection";

const SPOKEN_CARDINALS: Readonly<Record<CardinalDirection, string>> = {
  N: "nord",
  NNE: "nord-nord-est",
  NE: "nord-est",
  ENE: "est-nord-est",
  E: "est",
  ESE: "est-sud-est",
  SE: "sud-est",
  SSE: "sud-sud-est",
  S: "sud",
  SSO: "sud-sud-ouest",
  SO: "sud-ouest",
  OSO: "ouest-sud-ouest",
  O: "ouest",
  ONO: "ouest-nord-ouest",
  NO: "nord-ouest",
  NNO: "nord-nord-ouest",
};

export function spokenCardinal(cardinal: CardinalDirection): string {
  return SPOKEN_CARDINALS[cardinal];
}
