import { AppError } from "./AppError";

export class ModelLoadError extends AppError {
  private constructor(message: string, cause: unknown) {
    super(message, { cause });
  }

  static objectDetection(cause?: unknown): ModelLoadError {
    return new ModelLoadError(
      "Le modèle de détection d'objets n'a pas pu être chargé. Vérifiez la connexion " +
        "(premier lancement), puis rechargez la page ; le compas reste utilisable.",
      cause,
    );
  }

  static handPose(cause?: unknown): ModelLoadError {
    return new ModelLoadError(
      "Le modèle de reconnaissance des gestes n'a pas pu être chargé. Vérifiez la connexion, " +
        "puis rechargez la page ; les boutons restent utilisables.",
      cause,
    );
  }
}
