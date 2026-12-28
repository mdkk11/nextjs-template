import {
  CentsSchema,
  SeatCountSchema,
  StorageGbSchema,
  type Cents,
  type SeatCount,
  type StorageGb,
} from "./units";

export const planIds = ["starter", "pro", "business"] as const;
export const addonIds = ["analytics", "support", "audit"] as const;
export type PlanId = (typeof planIds)[number];
export type AddonId = (typeof addonIds)[number];

export type AddonOffer =
  | { kind: "unavailable" }
  | { kind: "included" }
  | { kind: "paid"; monthlyCents: Cents };
type PlanDefinition = {
  name: string;
  seatCents: Cents;
  maxSeats: SeatCount;
  includedGb: StorageGb;
  maxGb: StorageGb;
  offers: Record<AddonId, AddonOffer>;
};

export const storageStepGb = StorageGbSchema.parse(100);
export const storageStepCents = CentsSchema.parse(500);
export const billingIds = ["monthly", "yearly"] as const;
export type Billing = (typeof billingIds)[number];
export const billingTerms = {
  monthly: { months: 1, discountPercent: 0 },
  yearly: { months: 12, discountPercent: 20 },
} satisfies Record<Billing, { months: number; discountPercent: number }>;

const unavailable = { kind: "unavailable" } as const;
const included = { kind: "included" } as const;
const maxPaidGb = StorageGbSchema.parse(2000);

export const plans = {
  starter: {
    name: "Starter",
    seatCents: CentsSchema.parse(0),
    maxSeats: SeatCountSchema.parse(1),
    includedGb: StorageGbSchema.parse(5),
    maxGb: StorageGbSchema.parse(5),
    offers: { analytics: unavailable, support: unavailable, audit: unavailable },
  },
  pro: {
    name: "Pro",
    seatCents: CentsSchema.parse(2000),
    maxSeats: SeatCountSchema.parse(20),
    includedGb: StorageGbSchema.parse(100),
    maxGb: maxPaidGb,
    offers: {
      analytics: { kind: "paid", monthlyCents: CentsSchema.parse(3000) },
      support: { kind: "paid", monthlyCents: CentsSchema.parse(5000) },
      audit: unavailable,
    },
  },
  business: {
    name: "Business",
    seatCents: CentsSchema.parse(4900),
    maxSeats: SeatCountSchema.parse(100),
    includedGb: StorageGbSchema.parse(500),
    maxGb: maxPaidGb,
    offers: { analytics: included, support: included, audit: included },
  },
} as const satisfies Record<PlanId, PlanDefinition>;
