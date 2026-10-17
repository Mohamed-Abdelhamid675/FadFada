/**
 * An expected business-rule failure (e.g. "this time slot is already taken").
 * The `code` is a stable key the UI translates into Arabic or English.
 */
export type DomainErrorCode = "slotTaken" | "notSignedIn" | "therapistNotFound" | "cannotCancel" | "callNotAllowed";

export class DomainError extends Error {
  constructor(public readonly code: DomainErrorCode) {
    super(code);
    this.name = "DomainError";
  }
}
