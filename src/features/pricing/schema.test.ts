import { it, expect } from "vitest";

import { calculatePrice } from "./model/calculate-price";
import { initialConfiguration as config } from "./model/configuration";
import { EstimateSchema, EstimateErrorSchema } from "./schema";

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
