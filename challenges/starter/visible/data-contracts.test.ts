import { expect, it } from "vitest";
import { checkVersions, isBackwardCompatible } from "../../../src/compat";
import { registry } from "../../../src/contracts";
import { checkEvent } from "../../../src/validate";

const order = {
  order_id: "o-1001",
  customer_id: "c-77",
  total_cents: 2598,
  currency: "GBP",
  items: [
    { sku: "MUG-01", quantity: 2, unit_price_cents: 899 },
    { sku: "TEA-12", quantity: 1, unit_price_cents: 800, gift_wrap: true },
  ],
};

it("checkEvent accepts a valid order_placed v2 event", () => {
  expect(checkEvent(registry, { type: "order_placed", version: 2, payload: order })).toEqual([]);
});

it("checkEvent reports every problem with its path", () => {
  const payload = {
    ...order,
    currency: "JPY",
    items: [order.items[0], { sku: "TEA-12", quantity: "1", unit_price_cents: 800 }],
    note: "leave at door",
  };
  expect(checkEvent(registry, { type: "order_placed", version: 1, payload })).toEqual([
    { path: "$.currency", message: "must be one of: GBP, EUR" },
    { path: "$.items[1].quantity", message: "expected integer" },
    { path: "$.note", message: "unknown field" },
  ]);
});

it("version 2 is compatible with 1, and checkVersions catches the breaking version 3", () => {
  const { order_placed } = registry;
  expect(isBackwardCompatible(order_placed[1], order_placed[2])).toEqual({
    compatible: true,
    breaking: [],
  });
  expect(checkVersions(registry)).toEqual([
    {
      type: "order_placed",
      from: 2,
      to: 3,
      breaking: [
        { path: "$.customer_id", change: "field removed" },
        { path: "$.currency", change: "enum value removed: EUR" },
        { path: "$.items[].weight_kg", change: "type changed from number to integer" },
        { path: "$.coupon", change: "field made required" },
        { path: "$.customer_ref", change: "required field added" },
      ],
    },
  ]);
});
