import { describe, expect, it } from "vitest";

import { calculatePrice } from "./calculate-price";
import {
  changePlan,
  ConfigurationSchema,
  initialConfiguration,
  normalizeConfiguration,
  parseSeatInput,
} from "./configuration";
import { pricingQuery, restorePricing } from "./pricing-url";
import { CentsSchema, SeatCountSchema, StorageGbSchema } from "./units";

const pro = {
  plan: "pro",
  billing: "monthly",
  seats: 12,
  storageGb: 500,
  addons: ["analytics"],
} as const;

describe("Pricing", () => {
  it("prices the default configuration and each line in the example", () => {
    expect(calculatePrice(initialConfiguration).totalCents).toBe(10000);
    const monthly = calculatePrice(ConfigurationSchema.parse(pro));
    expect(monthly).toEqual({
      seatsCents: 24000,
      storageCents: 2000,
      addonsCents: 3000,
      monthlyCents: 29000,
      discountCents: 0,
      totalCents: 29000,
    });
    expect(calculatePrice(ConfigurationSchema.parse({ ...pro, billing: "yearly" }))).toEqual({
      ...monthly,
      discountCents: 69600,
      totalCents: 278400,
    });
  });
  it("separates units from plan limits", () => {
    expect(SeatCountSchema.safeParse(0).success).toBe(false);
    expect(StorageGbSchema.safeParse(1.5).success).toBe(false);
    expect(CentsSchema.safeParse(-1).success).toBe(false);
    expect(SeatCountSchema.parse(25)).toBe(25);
  });
  it.each([
    { seats: 25 },
    { storageGb: 99 },
    { storageGb: 201 },
    { storageGb: 2100 },
    { addons: ["audit"] },
    { addons: ["analytics", "analytics"] },
    { plan: "business" },
    { seats: 0 },
  ])("rejects invalid configurations %j", (change) => {
    expect(ConfigurationSchema.safeParse({ ...pro, ...change }).success).toBe(false);
  });
  it("rejects invalid seat edits without normalizing them or changing the last valid settings", () => {
    for (const text of ["", "0", "21", "-1", "2.5", "1e1", " 2"]) {
      expect(parseSeatInput(initialConfiguration, text)).toBeNull();
    }
    expect(parseSeatInput(initialConfiguration, "20")?.seats).toBe(20);
    expect(parseSeatInput(changePlan(initialConfiguration, "business"), "21")?.seats).toBe(21);
    expect(initialConfiguration.seats).toBe(5);
  });
  it("removes paid selections permanently when switching plans", () => {
    const current = ConfigurationSchema.parse(pro);
    const business = changePlan(current, "business");
    expect(business.addons).toEqual([]);
    expect(changePlan(business, "pro").addons).toEqual([]);
    const starter = changePlan(current, "starter");
    expect(starter).toMatchObject({ seats: 1, storageGb: 5, addons: [] });
    expect(calculatePrice(starter).totalCents).toBe(0);
    expect(current.addons).toEqual(["analytics"]);
  });
  it("clamps both limits and snaps to storage steps once", () => {
    const normalized = normalizeConfiguration({
      ...pro,
      seats: 99,
      storageGb: 151,
      addons: ["support", "support", "audit"],
    });
    expect(normalized).toMatchObject({ seats: 20, storageGb: 200, addons: ["support"] });
    expect(normalizeConfiguration({ ...normalized, addons: [...normalized.addons] })).toEqual(
      normalized,
    );
    expect(changePlan(initialConfiguration, "business").storageGb).toBe(500);
  });
  it("charges only storage above the included allocation", () => {
    for (const [storageGb, charge] of [
      [100, 0],
      [200, 500],
      [2000, 9500],
    ] as const) {
      expect(calculatePrice(ConfigurationSchema.parse({ ...pro, storageGb })).storageCents).toBe(
        charge,
      );
    }
  });
  it("round trips a canonical query without prices", () => {
    const query = "plan=pro&billing=yearly&seats=12&storage=500&addons=analytics";
    const { config, adjusted } = restorePricing(query);
    expect(adjusted).toBe(false);
    expect(config).toEqual({ ...pro, billing: "yearly" });
    expect(pricingQuery(config)).toBe(query);
    expect(restorePricing("")).toEqual({ config: initialConfiguration, adjusted: false });
  });
  it("restores bad fields individually, normalizes ranges and removes unknown options", () => {
    const result = restorePricing(
      "plan=bad&seats=1&seats=3&storage=9999&billing=foo&addons=unknown,analytics,analytics&price=0",
    );
    expect(result).toEqual({
      adjusted: true,
      config: { ...initialConfiguration, storageGb: 2000, addons: ["analytics"] },
    });
    expect(restorePricing("seats=-4&storage=100.1").config).toEqual({
      ...initialConfiguration,
      seats: 1,
    });
  });
});
