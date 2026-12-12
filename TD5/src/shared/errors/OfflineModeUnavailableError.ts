import { AppError } from "./AppError";

export class OfflineModeUnavailableError extends AppError {
  constructor(cause: unknown) {
    super(
      "Le mode hors ligne n'a pas pu être activé : l'application fonctionne, mais elle aura " +
        "besoin du réseau au prochain lancement.",
      { cause },
    );
  }
}
