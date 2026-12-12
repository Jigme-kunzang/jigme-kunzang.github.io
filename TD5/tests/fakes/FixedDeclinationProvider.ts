import type { DeclinationProvider } from "../../src/ports/DeclinationProvider";

export class FixedDeclinationProvider implements DeclinationProvider {
  constructor(private readonly declinationDegrees: number) {}

  declinationAt(): number {
    return this.declinationDegrees;
  }
}
