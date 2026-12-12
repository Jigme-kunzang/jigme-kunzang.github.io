import { AppError } from "./AppError";

export class RenderingUnavailableError extends AppError {
  constructor(cause: unknown) {
    super(
      "La 3D (WebGL) n'est pas disponible : activez l'accélération matérielle du navigateur " +
        "ou mettez à jour Chrome / Safari. Le cap reste affiché en haut de l'écran.",
      { cause },
    );
  }
}
