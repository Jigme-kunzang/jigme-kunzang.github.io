import { AppError } from "./AppError";

export class VoiceUnavailableError extends AppError {
  private constructor(message: string) {
    super(message);
  }

  static notSupported(): VoiceUnavailableError {
    return new VoiceUnavailableError(
      "La commande vocale n'est pas disponible dans ce navigateur : utilisez Chrome (Android) " +
        "ou Safari (iPhone) à jour.",
    );
  }

  static networkRequired(): VoiceUnavailableError {
    return new VoiceUnavailableError(
      "La reconnaissance vocale du navigateur a besoin d'Internet : vérifiez la connexion, " +
        "puis réessayez.",
    );
  }

  static permissionDenied(): VoiceUnavailableError {
    return new VoiceUnavailableError(
      "Micro refusé : autorisez le micro pour ce site dans les réglages du navigateur, " +
        "puis touchez de nouveau le bouton micro.",
    );
  }
}
