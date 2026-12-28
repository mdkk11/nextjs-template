import { z } from "zod";

import { addonIds, planIds, plans, storageStepGb, type PlanId } from "./plans";
import { SeatCountSchema, StorageGbSchema } from "./units";

export const PlanSchema = z.enum(planIds);
export const BillingSchema = z.enum(["monthly", "yearly"]);
export const AddonSchema = z.enum(addonIds);

export const ConfigurationSchema = z
  .strictObject({
    plan: PlanSchema,
    billing: BillingSchema,
    seats: SeatCountSchema,
    storageGb: StorageGbSchema,
    addons: z.array(AddonSchema).readonly(),
  })
  .refine(({ plan, seats, storageGb, addons }) => {
    const { maxSeats, includedGb, maxGb, offers } = plans[plan];
    return (
      seats <= maxSeats &&
      storageGb >= includedGb &&
      storageGb <= maxGb &&
      (storageGb - includedGb) % storageStepGb === 0 &&
      new Set(addons).size === addons.length &&
      addons.every((id) => offers[id].kind === "paid")
    );
  })
  .readonly()
  .brand<"PricingConfiguration">();

export type PricingConfiguration = z.output<typeof ConfigurationSchema>;
type Draft = z.input<typeof ConfigurationSchema>;

export const initialConfiguration = ConfigurationSchema.parse({
  plan: "pro",
  billing: "monthly",
  seats: 5,
  storageGb: 100,
  addons: [],
});

// Only plan changes and URL restoration may adjust out-of-range values.
export function normalizeConfiguration(input: Draft) {
  const { maxSeats, includedGb, maxGb, offers } = plans[input.plan];
  const steps = Math.round((input.storageGb - includedGb) / storageStepGb);
  return ConfigurationSchema.parse({
    ...input,
    seats: Math.max(1, Math.min(input.seats, maxSeats)),
    storageGb: Math.max(includedGb, Math.min(includedGb + steps * storageStepGb, maxGb)),
    addons: addonIds.filter((id) => input.addons.includes(id) && offers[id].kind === "paid"),
  });
}

export function changePlan(current: PricingConfiguration, plan: PlanId) {
  return normalizeConfiguration({ ...current, plan, addons: [...current.addons] });
}
