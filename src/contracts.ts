// The contracts the producers and consumers agreed on. You don't need to change this file.
import type { Registry, Schema } from "./schema.ts";

const item = (extra: Record<string, Schema>): Schema => ({
  type: "object",
  properties: {
    sku: { type: "string" },
    quantity: { type: "integer" },
    unit_price_cents: { type: "integer" },
    ...extra,
  },
  required: ["sku", "quantity", "unit_price_cents"],
});

export const registry: Registry = {
  order_placed: {
    1: {
      type: "object",
      properties: {
        order_id: { type: "string" },
        customer_id: { type: "string" },
        total_cents: { type: "integer" },
        currency: { type: "string", enum: ["GBP", "EUR"] },
        items: { type: "array", items: item({}) },
      },
      required: ["order_id", "customer_id", "total_cents", "currency", "items"],
    },
    2: {
      type: "object",
      properties: {
        order_id: { type: "string" },
        customer_id: { type: "string" },
        total_cents: { type: "integer" },
        currency: { type: "string", enum: ["GBP", "EUR", "USD"] },
        items: {
          type: "array",
          items: item({ gift_wrap: { type: "boolean" }, weight_kg: { type: "number" } }),
        },
        coupon: { type: "string" },
      },
      required: ["order_id", "customer_id", "total_cents", "currency", "items"],
    },
    // A producer team's proposal for version 3.
    3: {
      type: "object",
      properties: {
        order_id: { type: "string" },
        customer_ref: { type: "string" },
        total_cents: { type: "integer" },
        currency: { type: "string", enum: ["GBP", "USD"] },
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              sku: { type: "string" },
              quantity: { type: "number" },
              unit_price_cents: { type: "integer" },
              gift_wrap: { type: "boolean" },
              weight_kg: { type: "integer" },
            },
            required: ["sku", "quantity", "unit_price_cents"],
          },
        },
        coupon: { type: "string" },
      },
      required: ["order_id", "customer_ref", "total_cents", "currency", "items", "coupon"],
    },
  },
  customer_signed_up: {
    1: {
      type: "object",
      properties: {
        customer_id: { type: "string" },
        email: { type: "string" },
      },
      required: ["customer_id", "email"],
    },
    2: {
      type: "object",
      properties: {
        customer_id: { type: "string" },
        email: { type: "string" },
        marketing_opt_in: { type: "boolean" },
        address: {
          type: "object",
          properties: { line1: { type: "string" }, postcode: { type: "string" } },
          required: ["postcode"],
        },
      },
      required: ["customer_id", "email"],
    },
  },
};
