import { differs, oracleProperty, pass } from "@tanstack/oracles";
import * as fc from "fast-check";

import { calculatePrice } from "./calculate-price";
import { ConfigurationSchema } from "./configuration";

// Specify the catalog independently. A production limit change must not narrow this sample.
const billing = fc.constantFrom("monthly", "yearly");
const capacities = Array.from({ length: 20 }, (_, i) => (i + 1) * 100);
const arbitrary = fc.oneof(
  fc.record({
    plan: fc.constant("starter"),
    billing,
    seats: fc.constant(1),
    storageGb: fc.constant(5),
    addons: fc.tuple(),
  }),
  fc.record({
    plan: fc.constant("pro"),
    billing,
    seats: fc.integer({ min: 1, max: 20 }),
    storageGb: fc.constantFrom(...capacities),
    addons: fc.subarray(["analytics", "support"]),
  }),
  fc.record({
    plan: fc.constant("business"),
    billing,
    seats: fc.integer({ min: 1, max: 100 }),
    storageGb: fc.constantFrom(...capacities.slice(4)),
    addons: fc.tuple(),
  }),
);

type Input = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never;

function reference(input: Input) {
  const [seatRate, included] =
    input.plan === "starter" ? [0, 5] : input.plan === "pro" ? [2000, 100] : [4900, 500];
  const seatsCents = seatRate * input.seats;
  let storageCents = 0;
  for (let gb = included; gb < input.storageGb; gb += 100) storageCents += 500;
  let addonsCents = 0;
  for (const id of input.addons) addonsCents += id === "support" ? 5000 : 3000;
  const monthlyCents = seatsCents + storageCents + addonsCents;
  const annual = input.billing === "yearly";
  const discountCents = annual ? Math.round((monthlyCents * 12) / 5) : 0;
  const totalCents = annual ? monthlyCents * 12 - discountCents : monthlyCents;
  return { seatsCents, storageCents, addonsCents, monthlyCents, discountCents, totalCents };
}

oracleProperty({
  id: "pricing",
  owns: ["src/features/pricing/model/calculate-price.ts"],
  law: {
    statement:
      "Every valid input produces an estimate with the published charges, discount and total.",
    authority:
      "Starter is free. Pro costs $20 per seat and Business $49. Extra 100 GB blocks cost $5. Annual billing saves 20% on all charges.",
    limits: "Valid configurations in USD before tax.",
  },
  histories: {
    arbitrary,
    runs: 120,
    fixedSeeds: [1284],
    fixed: [
      {
        name: "first extra block and both add-ons",
        history: {
          plan: "pro",
          billing: "yearly",
          seats: 20,
          storageGb: 200,
          addons: ["analytics", "support"],
        },
      },
      {
        name: "included capacity",
        history: { plan: "business", billing: "monthly", seats: 100, storageGb: 500, addons: [] },
      },
    ],
  },
  model: reference,
  driver(input, observe) {
    const parsed = ConfigurationSchema.safeParse(input);
    if (!parsed.success) {
      observe("estimate", "valid input rejected");
      return;
    }
    let result;
    try {
      result = calculatePrice(parsed.data);
    } catch (error) {
      observe("estimate", String(error));
      return;
    }
    observe("estimate", result);
  },
  check(_input, trace, expected) {
    return differs("estimate", "pricing", trace[0]?.value, expected) ?? pass;
  },
});
