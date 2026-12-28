import { it, expect } from "vitest";

import { calculatePrice } from "./model/calculate-price";
import { ConfigurationSchema, initialConfiguration as config } from "./model/configuration";
import { EstimateSchema, EstimateErrorSchema, estimateSchemaFor } from "./schema";

it("validates USD estimates and structured rejections", () => {
  const price = calculatePrice(config);
  const estimate = { price, config, currency: "USD" };
  expect(EstimateSchema.parse(estimate)).toEqual(estimate);
  expect(EstimateSchema.safeParse({ ...estimate, currency: "EUR" }).success).toBe(false);
  expect(
    EstimateSchema.safeParse({ ...estimate, price: { ...price, totalCents: -1 } }).success,
  ).toBe(false);
  expect(EstimateErrorSchema.safeParse({ error: "invalid_configuration", price }).success).toBe(
    false,
  );
});

it("rejects inconsistent line items, discounts and totals for either billing cycle", () => {
  for (const billing of ["monthly", "yearly"]) {
    const current = ConfigurationSchema.parse({ ...config, billing });
    const price = calculatePrice(current);
    const estimate = { config: current, currency: "USD", price };
    expect(EstimateSchema.safeParse(estimate).success).toBe(true);
    for (const change of [
      { totalCents: 1 },
      { seatsCents: 1 },
      { monthlyCents: 1 },
      { discountCents: price.discountCents + 1, totalCents: price.totalCents - 1 },
      { seatsCents: Number.MAX_SAFE_INTEGER, monthlyCents: Number.MAX_SAFE_INTEGER },
    ]) {
      expect(
        EstimateSchema.safeParse({ ...estimate, price: { ...price, ...change } }).success,
      ).toBe(false);
    }
  }
});

it("matches the requested configuration independently of add-on order", () => {
  const requested = ConfigurationSchema.parse({ ...config, addons: ["analytics", "support"] });
  const schema = estimateSchemaFor(requested);
  const estimate = { config: requested, currency: "USD", price: calculatePrice(requested) };
  expect(
    schema.safeParse({ ...estimate, config: { ...requested, addons: ["support", "analytics"] } })
      .success,
  ).toBe(true);
  for (const change of [
    { seats: 6 },
    { billing: "yearly" },
    { storageGb: 200 },
    { addons: ["analytics"] },
  ]) {
    const other = ConfigurationSchema.parse({ ...requested, ...change });
    expect(
      schema.safeParse({ ...estimate, config: other, price: calculatePrice(other) }).success,
    ).toBe(false);
  }
});
