import type { PricingConfiguration } from "../model/configuration";
import { yearlyDiscountPercent } from "../model/plans";
import type { Cents } from "../model/units";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  trailingZeroDisplay: "stripIfInteger",
});

export function money(cents: number) {
  return dollars.format(cents / 100);
}

// Display only. An annual invoice is rounded once on the entire subtotal.
export function monthlyRate(cents: Cents, billing: PricingConfiguration["billing"]) {
  return money(billing === "yearly" ? (cents * (100 - yearlyDiscountPercent)) / 100 : cents);
}
