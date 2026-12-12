import type { NavigationTarget } from "../geo/NavigationTarget";

export type VoiceAction =
  "announce-heading" | "toggle-pause" | "lock-ahead" | "recalibrate" | "clear-target";

export type VoiceIntent =
  | { readonly kind: "action"; readonly action: VoiceAction }
  | { readonly kind: "go-to"; readonly target: NavigationTarget }
  | { readonly kind: "unknown-place"; readonly spokenName: string }
  | { readonly kind: "not-understood"; readonly transcript: string }
  | { readonly kind: "silence" };

const GO_TO_PATTERN =
  /^(?:cible|va a|va au|aller a|allons a|guide moi (?:vers|a)|emmene moi (?:vers|a))\s+(.+)$/;
const LEADING_ARTICLE = /^(?:la|le|les|l|au|aux)\s+/;
const ACTION_PATTERNS: readonly (readonly [VoiceAction, RegExp])[] = [
  ["clear-target", /\b(?:efface|annule|supprime)/],
  ["lock-ahead", /\bverrouill/],
  ["recalibrate", /calibr/],
  ["toggle-pause", /\b(?:pause|reprend|reprise|continue)/],
  ["announce-heading", /\b(?:cap|direction|orientation)\b/],
];

function normalizeSpeech(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchesPlace(spokenName: string, place: NavigationTarget): boolean {
  const placeName = normalizeSpeech(place.name);
  return placeName.includes(spokenName) || spokenName.includes(placeName);
}

function goToIntent(spokenName: string, places: readonly NavigationTarget[]): VoiceIntent {
  const target = places.find((place) => matchesPlace(spokenName, place));
  return target ? { kind: "go-to", target } : { kind: "unknown-place", spokenName };
}

function actionIntent(sentence: string, transcript: string): VoiceIntent {
  const match = ACTION_PATTERNS.find(([, pattern]) => pattern.test(sentence));
  return match ? { kind: "action", action: match[0] } : { kind: "not-understood", transcript };
}

export function parseVoiceCommand(
  transcript: string,
  places: readonly NavigationTarget[],
): VoiceIntent {
  const sentence = normalizeSpeech(transcript);
  if (sentence === "") return { kind: "silence" };
  const destination = GO_TO_PATTERN.exec(sentence)?.[1];
  if (destination !== undefined)
    return goToIntent(destination.replace(LEADING_ARTICLE, ""), places);
  return actionIntent(sentence, transcript.trim());
}
