import { AppError } from "./AppError";

export class CameraUnavailableError extends AppError {
  private constructor(message: string) {
    super(message);
  }

  static permissionDenied(): CameraUnavailableError {
    return new CameraUnavailableError(
      "Accès à la caméra refusé. Autorisez la caméra (Réglages > Safari > Caméra sur iPhone, " +
        "icône de cadenas dans Chrome), puis rechargez la page.",
    );
  }

  static notFound(): CameraUnavailableError {
    return new CameraUnavailableError(
      "Caméra introuvable. Ouvrez l'application en HTTPS sur un appareil équipé d'une caméra ; " +
        "le compas reste utilisable sans l'image.",
    );
  }
}
