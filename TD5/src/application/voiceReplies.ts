import { spokenCardinal } from "../domain/angles/spokenCardinal";
import type { NavigationTarget } from "../domain/geo/NavigationTarget";
import type { VoiceAction, VoiceIntent } from "../domain/voice/parseVoiceCommand";
import type { AppState, HeadingState } from "./AppState";

const SILENCE_REPLY = "Je n'ai rien entendu.";
const UNKNOWN_HEADING_REPLY = "Cap inconnu pour l'instant.";

function headingSentence(heading: HeadingState): string {
  if (heading.status !== "ready") return UNKNOWN_HEADING_REPLY;
  const degrees = heading.heading.roundedDegrees();
  return `Cap ${degrees} degrés, ${spokenCardinal(heading.heading.cardinal())}.`;
}

const ACTION_REPLIES: Readonly<Record<VoiceAction, (state: AppState) => string>> = {
  "announce-heading": ({ heading }) => headingSentence(heading),
  "toggle-pause": ({ paused }) => (paused ? "Pause." : "Reprise."),
  "lock-ahead": ({ navigation }) =>
    navigation.status === "bearing-locked" ? "Direction verrouillée." : UNKNOWN_HEADING_REPLY,
  recalibrate: () => "Décrivez lentement un 8 avec le téléphone.",
  "clear-target": () => "Cible effacée.",
};

export function actionReply(action: VoiceAction, state: AppState): string {
  return ACTION_REPLIES[action](state);
}

export function targetReply(target: NavigationTarget): string {
  return `Cible : ${target.name}.`;
}

export function fallbackReply(
  intent: Exclude<VoiceIntent, { kind: "action" } | { kind: "go-to" }>,
  places: readonly NavigationTarget[],
): string {
  if (intent.kind === "silence") return SILENCE_REPLY;
  if (intent.kind === "unknown-place") {
    const knownNames = places.map((place) => place.name).join(", ");
    return `Lieu inconnu : ${intent.spokenName}. Lieux connus : ${knownNames}.`;
  }
  return `Je n'ai pas compris « ${intent.transcript} ». Dites par exemple « cap » ou « cible tour Eiffel ».`;
}
