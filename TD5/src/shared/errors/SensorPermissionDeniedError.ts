import { AppError } from "./AppError";

export class SensorPermissionDeniedError extends AppError {
  constructor() {
    super(
      "Accès au capteur d'orientation refusé. Sur iPhone : Réglages > Safari > " +
        "« Mouvement et orientation », puis rechargez la page et appuyez sur « Démarrer ».",
    );
  }
}
