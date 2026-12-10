import { expect, it } from "vitest";
import { registry } from "../src/contracts";
import type { Schema } from "../src/schema";

it("holds two event types with numbered versions, each an object schema", () => {
  expect(Object.keys(registry).sort()).toEqual(["customer_signed_up", "order_placed"]);
  expect(Object.keys(registry.order_placed)).toEqual(["1", "2", "3"]);
  for (const versions of Object.values(registry))
    for (const schema of Object.values(versions)) expect(schema.type).toBe("object");
});

it("only requires fields a schema lists", () => {
  const visit = (schema: Schema): void => {
    if (schema.type === "array") visit(schema.items);
    if (schema.type !== "object") return;
    for (const key of schema.required ?? []) expect(Object.keys(schema.properties)).toContain(key);
    Object.values(schema.properties).forEach(visit);
  };
  for (const versions of Object.values(registry)) Object.values(versions).forEach(visit);
});
