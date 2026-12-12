import { AppError } from "./AppError";

const NO_COMPASS_MESSAGE =
  "Aucune boussole détectée. Utilisez Chrome (Android) ou Safari (iPhone) sur un téléphone, " +
  "ou ajoutez ?simulate à l'adresse pour le mode simulation.";

export class SensorUnavailableError extends AppError {
  constructor(message = NO_COMPASS_MESSAGE) {
    super(message);
  }

  static relativeOrientationOnly(): SensorUnavailableError {
    return new SensorUnavailableError(
      "Ce navigateur ne donne pas le nord (orientation relative seulement, ex. Firefox Android). " +
        "Ouvrez l'application dans Chrome (Android) ou Safari (iPhone).",
    );
  }
}
