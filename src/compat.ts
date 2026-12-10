// Deciding whether a new contract version is backward compatible. Every rule is in the README.
import type { Compatibility, IncompatibleStep, Registry, Schema } from "./schema.ts";

/** Whether every value valid under `oldSchema` is also valid under `newSchema`, and if not, why. */
export function isBackwardCompatible(oldSchema: Schema, newSchema: Schema): Compatibility {
  throw new Error("isBackwardCompatible isn't built yet");
}

/** Every step between consecutive versions in the registry that isn't backward compatible. */
export function checkVersions(registry: Registry): IncompatibleStep[] {
  throw new Error("checkVersions isn't built yet");
}
