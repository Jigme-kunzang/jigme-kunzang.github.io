import { expect, it } from "vitest";
import { type AppState, INITIAL_APP_STATE } from "../../../src/application/AppState";
import { actionReply } from "../../../src/application/voiceReplies";
import type { VoiceAction } from "../../../src/domain/voice/parseVoiceCommand";

interface ReplyCase {
  readonly description: string;
  readonly action: VoiceAction;
  readonly changes: Partial<AppState>;
  readonly expected: string;
}

const LOCKED: Partial<AppState> = { navigation: { status: "bearing-locked", bearingDegrees: 90 } };

it.each<ReplyCase>([
  {
    description: "la pause",
    action: "toggle-pause",
    changes: { paused: true },
    expected: "Pause.",
  },
  { description: "la reprise", action: "toggle-pause", changes: {}, expected: "Reprise." },
  {
    description: "le verrouillage",
    action: "lock-ahead",
    changes: LOCKED,
    expected: "Direction verrouillée.",
  },
  {
    description: "un verrouillage impossible",
    action: "lock-ahead",
    changes: {},
    expected: "Cap inconnu pour l'instant.",
  },
  {
    description: "la recalibration",
    action: "recalibrate",
    changes: {},
    expected: "Décrivez lentement un 8 avec le téléphone.",
  },
  {
    description: "l'effacement de la cible",
    action: "clear-target",
    changes: {},
    expected: "Cible effacée.",
  },
])("confirme à voix haute $description", ({ action, changes, expected }) => {
  // Arrange
  const state = { ...INITIAL_APP_STATE, ...changes };

  // Act
  const reply = actionReply(action, state);

  // Assert
  expect(reply).toBe(expected);
});
