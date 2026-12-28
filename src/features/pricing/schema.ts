import { z } from "zod";

import { billingTotals, type PriceEstimate } from "./model/calculate-price";
import {
  ConfigurationSchema,
  sameConfiguration,
  type PricingConfiguration,
} from "./model/configuration";
import { CentsSchema } from "./model/units";

const priceFields = {
  seatsCents: CentsSchema,
  storageCents: CentsSchema,
  addonsCents: CentsSchema,
  monthlyCents: CentsSchema,
  discountCents: CentsSchema,
  totalCents: CentsSchema,
} satisfies Record<keyof PriceEstimate, typeof CentsSchema>;

export const EstimateSchema = z
  .strictObject({
    config: ConfigurationSchema,
    currency: z.literal("USD"),
    price: z.strictObject(priceFields),
  })
  .refine(({ config, price }) => {
    // The server supplies the line items. Validate the arithmetic without repricing them.
    const totals = billingTotals(price.monthlyCents, config.billing);
    return (
      price.monthlyCents === price.seatsCents + price.storageCents + price.addonsCents &&
      price.discountCents === totals.discountCents &&
      price.totalCents === totals.totalCents
    );
  });

export function estimateSchemaFor(requested: PricingConfiguration) {
  return EstimateSchema.refine(({ config }) => sameConfiguration(config, requested));
}

export const EstimateErrorSchema = z.strictObject({ error: z.literal("invalid_configuration") });
export type Estimate = z.infer<typeof EstimateSchema>;
