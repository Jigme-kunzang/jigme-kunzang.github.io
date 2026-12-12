import type { AppState, HeadingState } from "../../application/AppState";
import { shortestAngularDifference } from "../../domain/angles/angleMath";
import { cardinalFromDegrees } from "../../domain/angles/CardinalDirection";
import type { TargetRelation } from "../../domain/geo/TargetRelation";

const NO_TARGET_HINT = "Agrandissez la carte et touchez-la pour choisir une cible";
const BEARING_LOCKED_LABEL = "Direction verrouillée";

function turnHint(relativeDegrees: number): string {
  const rounded = Math.round(relativeDegrees);
  if (rounded === 0) return "droit devant";
  return rounded > 0 ? `tournez à droite de ${rounded}°` : `tournez à gauche de ${-rounded}°`;
}

function directionParts(bearingDegrees: number, heading: HeadingState): string[] {
  const parts = [`${Math.round(bearingDegrees) % 360}° ${cardinalFromDegrees(bearingDegrees)}`];
  if (heading.status !== "ready") return parts;
  return [...parts, turnHint(shortestAngularDifference(heading.heading.degrees, bearingDegrees))];
}

function guidingText(name: string, relation: TargetRelation, heading: HeadingState): string {
  const distance = relation.distance.toDisplayText();
  return [name, distance, ...directionParts(relation.bearingDegrees, heading)].join(" · ");
}

export function navigationText({ navigation, heading }: AppState): string {
  if (navigation.status === "no-target") return NO_TARGET_HINT;
  if (navigation.status === "bearing-locked") {
    return [BEARING_LOCKED_LABEL, ...directionParts(navigation.bearingDegrees, heading)].join(
      " · ",
    );
  }
  if (navigation.status === "awaiting-position") {
    return `${navigation.target.name} · en attente du GPS…`;
  }
  return guidingText(navigation.target.name, navigation.relation, heading);
}
