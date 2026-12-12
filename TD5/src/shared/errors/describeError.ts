import { AppError } from "./AppError";

export function describeError(error: unknown): string {
  if (error instanceof AppError) return error.message;
  const detail = error instanceof Error ? error.message : String(error);
  return `Erreur inattendue : ${detail}`;
}
