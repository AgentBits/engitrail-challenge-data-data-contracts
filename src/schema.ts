// The schema language for event contracts: a small subset of JSON Schema. You don't need to change
// this file. Every rule for checking values and comparing versions is in the README.

/** A schema describes one value. Objects are closed: a field the schema doesn't list is an error. */
export type Schema =
  | { type: "string"; enum?: string[] }
  | { type: "number" }
  | { type: "integer" }
  | { type: "boolean" }
  | { type: "object"; properties: Record<string, Schema>; required?: string[] }
  | { type: "array"; items: Schema };

export type SchemaType = Schema["type"];

/** Every version of every event type: registry["order_placed"][2] is version 2's payload schema. */
export type Registry = Record<string, Record<number, Schema>>;

/** What a producer sends: the event type, the contract version it claims, and the payload. */
export type ProducerEvent = { type: string; version: number; payload: unknown };

/** One problem with a value, at a path such as $.items[2].sku. */
export type ValidationError = { path: string; message: string };

/** One reason a new schema version isn't backward compatible, at a path such as $.items[].sku. */
export type BreakingChange = { path: string; change: string };

export type Compatibility = { compatible: boolean; breaking: BreakingChange[] };

/** One step between consecutive versions of an event type that isn't backward compatible. */
export type IncompatibleStep = {
  type: string;
  from: number;
  to: number;
  breaking: BreakingChange[];
};
