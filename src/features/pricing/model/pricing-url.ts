import {
  AddonSchema,
  BillingSchema,
  initialConfiguration,
  normalizeConfiguration,
  PlanSchema,
  type PricingConfiguration,
} from "./configuration";
import { addonIds } from "./plans";

export function pricingQuery(config: PricingConfiguration) {
  const params = new URLSearchParams({
    plan: config.plan,
    billing: config.billing,
    seats: String(config.seats),
    storage: String(config.storageGb),
  });
  const selected = addonIds.filter((id) => config.addons.includes(id));
  if (selected.length) params.set("addons", selected.join(","));
  return params.toString();
}

export function restorePricing(query: string) {
  const params = new URLSearchParams(query);
  function single(key: string) {
    const values = params.getAll(key);
    return values.length === 1 ? values[0] : undefined;
  }
  function integer(key: string, fallback: number) {
    const raw = single(key);
    return raw && /^-?\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : fallback;
  }
  const config = normalizeConfiguration({
    plan: PlanSchema.catch(initialConfiguration.plan).parse(single("plan")),
    billing: BillingSchema.catch(initialConfiguration.billing).parse(single("billing")),
    seats: integer("seats", initialConfiguration.seats),
    storageGb: integer("storage", initialConfiguration.storageGb),
    addons: (single("addons")?.split(",") ?? []).flatMap((value) => {
      const result = AddonSchema.safeParse(value);
      return result.success ? [result.data] : [];
    }),
  });
  const canonical = new URLSearchParams(pricingQuery(config));
  const adjusted = Array.from(params.keys()).some(
    (key) => params.getAll(key).length !== 1 || params.get(key) !== canonical.get(key),
  );
  return { config, adjusted };
}
