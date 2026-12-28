import { billingTerms, type Billing } from "../model/plans";
import type { Cents } from "../model/units";

export const billingLabels = {
  monthly: { option: "Monthly", period: "month", adjective: "Monthly" },
  yearly: { option: "Yearly", period: "year", adjective: "Annual" },
} satisfies Record<Billing, { option: string; period: string; adjective: string }>;

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  trailingZeroDisplay: "stripIfInteger",
});

export function money(cents: number) {
  return dollars.format(cents / 100);
}

// Display only. An annual invoice is rounded once on the entire subtotal.
export function monthlyRate(cents: Cents, billing: Billing) {
  return money((cents * (100 - billingTerms[billing].discountPercent)) / 100);
}
