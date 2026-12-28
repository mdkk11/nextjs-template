import { z } from "zod";

import { addonIds, billingIds, planIds, plans, storageStepGb, type PlanId } from "./plans";
import { SeatCountSchema, StorageGbSchema } from "./units";

export const PlanSchema = z.enum(planIds);
export const BillingSchema = z.enum(billingIds);
export const AddonSchema = z.enum(addonIds);

function clampSeats(plan: PlanId, seats: number) {
  return Math.max(1, Math.min(seats, plans[plan].maxSeats));
}

function alignStorage(plan: PlanId, storageGb: number) {
  const { includedGb, maxGb } = plans[plan];
  const steps = Math.round((storageGb - includedGb) / storageStepGb);
  return Math.max(includedGb, Math.min(includedGb + steps * storageStepGb, maxGb));
}

export const ConfigurationSchema = z
  .strictObject({
    plan: PlanSchema,
    billing: BillingSchema,
    seats: SeatCountSchema,
    storageGb: StorageGbSchema,
    addons: z.array(AddonSchema).readonly(),
  })
  .refine(({ plan, seats, storageGb, addons }) => {
    return (
      seats === clampSeats(plan, seats) &&
      storageGb === alignStorage(plan, storageGb) &&
      new Set(addons).size === addons.length &&
      addons.every((id) => plans[plan].offers[id].kind === "paid")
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
  const { plan } = input;
  return ConfigurationSchema.parse({
    ...input,
    seats: clampSeats(plan, input.seats),
    storageGb: alignStorage(plan, input.storageGb),
    addons: addonIds.filter(
      (id) => input.addons.includes(id) && plans[plan].offers[id].kind === "paid",
    ),
  });
}

export function parseSeatInput(current: PricingConfiguration, text: string) {
  if (!/^\d+$/.test(text)) return null;
  const result = ConfigurationSchema.safeParse({ ...current, seats: Number(text) });
  return result.success ? result.data : null;
}

export function changePlan(current: PricingConfiguration, plan: PlanId) {
  return normalizeConfiguration({ ...current, plan, addons: [...current.addons] });
}

export function sameConfiguration(a: PricingConfiguration, b: PricingConfiguration) {
  return (
    a.plan === b.plan &&
    a.billing === b.billing &&
    a.seats === b.seats &&
    a.storageGb === b.storageGb &&
    a.addons.length === b.addons.length &&
    a.addons.every((id) => b.addons.includes(id))
  );
}
