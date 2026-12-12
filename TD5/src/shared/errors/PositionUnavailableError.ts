import { AppError } from "./AppError";

export class PositionUnavailableError extends AppError {
  private constructor(message: string) {
    super(message);
  }

  static permissionDenied(): PositionUnavailableError {
    return new PositionUnavailableError(
      "Position refusée : la navigation et le vrai nord sont désactivés. Autorisez la " +
        "localisation pour ce site (Réglages > Safari > Position sur iPhone), puis rechargez.",
    );
  }

  static unavailable(): PositionUnavailableError {
    return new PositionUnavailableError(
      "Position GPS introuvable pour l'instant : sortez à découvert ou activez la localisation. " +
        "Le compas reste utilisable (nord magnétique).",
    );
  }
}
