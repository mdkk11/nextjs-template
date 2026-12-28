import type { PricingConfiguration } from "./configuration";
import { plans, storageStepCents, storageStepGb, yearlyDiscountPercent } from "./plans";
import { CentsSchema } from "./units";

export function calculatePrice(config: PricingConfiguration) {
  const plan = plans[config.plan];
  const seatsCents = CentsSchema.parse(config.seats * plan.seatCents);
  const storageCents = CentsSchema.parse(
    ((config.storageGb - plan.includedGb) / storageStepGb) * storageStepCents,
  );
  const addonsCents = CentsSchema.parse(
    config.addons.reduce((sum, id) => {
      const offer = plan.offers[id];
      if (offer.kind !== "paid") throw new Error("Only paid add-ons can be selected.");
      return sum + offer.monthlyCents;
    }, 0),
  );
  const monthlyCents = CentsSchema.parse(seatsCents + storageCents + addonsCents);
  const yearly = config.billing === "yearly";
  const subtotal = monthlyCents * (yearly ? 12 : 1);
  const discountCents = CentsSchema.parse(
    yearly ? Math.round((subtotal * yearlyDiscountPercent) / 100) : 0,
  );
  const totalCents = CentsSchema.parse(subtotal - discountCents);
  return { seatsCents, storageCents, addonsCents, monthlyCents, discountCents, totalCents };
}

export type PriceEstimate = ReturnType<typeof calculatePrice>;
