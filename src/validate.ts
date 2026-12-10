// Checking a producer's event against its contract. Every rule is in the README.
import type { ProducerEvent, Registry, Schema, ValidationError } from "./schema.ts";

/** The path of a field inside `path`: $.items, or $["first name"] when the key isn't a plain name. */
export function fieldPath(path: string, key: string): string {
  throw new Error("fieldPath isn't built yet");
}

/** Every problem with `value` against `schema`, in the order the README gives. [] means valid. */
export function validate(schema: Schema, value: unknown, path = "$"): ValidationError[] {
  throw new Error("validate isn't built yet");
}

/** Finds the event's contract version in the registry and validates its payload. */
export function checkEvent(registry: Registry, event: ProducerEvent): ValidationError[] {
  throw new Error("checkEvent isn't built yet");
}
