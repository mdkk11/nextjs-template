import type { PricingConfiguration } from "./configuration";
import { billingTerms, plans, storageStepCents, storageStepGb, type Billing } from "./plans";
import { CentsSchema, type Cents } from "./units";

export function billingTotals(monthlyCents: Cents, billing: Billing) {
  const { months, discountPercent } = billingTerms[billing];
  const subtotalCents = monthlyCents * months;
  const discountCents = Math.round((subtotalCents * discountPercent) / 100);
  return { discountCents, totalCents: subtotalCents - discountCents };
}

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
  const totals = billingTotals(monthlyCents, config.billing);
  return {
    seatsCents,
    storageCents,
    addonsCents,
    monthlyCents,
    discountCents: CentsSchema.parse(totals.discountCents),
    totalCents: CentsSchema.parse(totals.totalCents),
  };
}

export type PriceEstimate = ReturnType<typeof calculatePrice>;
