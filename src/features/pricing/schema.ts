import { z } from "zod";

import type { PriceEstimate } from "./model/calculate-price";
import { ConfigurationSchema } from "./model/configuration";
import { CentsSchema } from "./model/units";

const priceFields = {
  seatsCents: CentsSchema,
  storageCents: CentsSchema,
  addonsCents: CentsSchema,
  monthlyCents: CentsSchema,
  discountCents: CentsSchema,
  totalCents: CentsSchema,
} satisfies Record<keyof PriceEstimate, typeof CentsSchema>;

export const EstimateSchema = z.strictObject({
  config: ConfigurationSchema,
  currency: z.literal("USD"),
  price: z.strictObject(priceFields),
});

export const EstimateErrorSchema = z.strictObject({ error: z.literal("invalid_configuration") });
export type Estimate = z.infer<typeof EstimateSchema>;
