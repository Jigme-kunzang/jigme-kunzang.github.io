import { AppError } from "./AppError";

export class InsecureContextError extends AppError {
  constructor() {
    super(
      "La caméra, la position et la boussole exigent une connexion sécurisée : " +
        "ouvrez l'application avec une adresse en https:// (ou sur localhost).",
    );
  }
}
