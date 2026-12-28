import type { PriceEstimate } from "../model/calculate-price";
import type { PricingConfiguration } from "../model/configuration";
import { plans, yearlyDiscountPercent } from "../model/plans";
import { money } from "./format";

type Props = { config: PricingConfiguration; price: PriceEstimate };

export function Total({ config, price }: Props) {
  const yearly = config.billing === "yearly";
  return (
    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
      <strong className="text-[1.9em] leading-tight font-semibold tracking-tight tabular-nums">
        {money(price.totalCents)}
      </strong>
      <span className="text-sm opacity-80">/ {yearly ? "year" : "month"}</span>
    </span>
  );
}

export function Breakdown({ config, price }: Props) {
  const yearly = config.billing === "yearly";
  const plan = plans[config.plan];
  const rows = [
    [`${plan.name} · ${config.seats} ${config.seats === 1 ? "seat" : "seats"}`, price.seatsCents],
    [`Extra storage · ${config.storageGb - plan.includedGb} GB`, price.storageCents],
    [`Add-ons (${config.addons.length})`, price.addonsCents],
  ] as const;
  return (
    <>
      {yearly && (
        <p className="mb-3 text-xs font-medium tracking-wider uppercase opacity-80">
          Monthly rates before discount
        </p>
      )}
      <dl className="space-y-3 text-sm">
        {rows.map(([name, amount]) => (
          <div key={name} className="flex justify-between gap-1">
            <dt className="opacity-85">{name}</dt>
            <dd className="font-mono font-medium">{money(amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-current/20 pt-4 font-semibold">
          <dt>{yearly ? "12-month subtotal" : "Monthly subtotal"}</dt>
          <dd className="font-mono">
            {money(yearly ? price.totalCents + price.discountCents : price.monthlyCents)}
          </dd>
        </div>
        {yearly && (
          <div className="flex justify-between">
            <dt>Annual savings ({yearlyDiscountPercent}%)</dt>
            <dd className="font-mono">
              {price.discountCents > 0 ? "−" : ""}
              {money(price.discountCents)}
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-5 border-t border-current/20 pt-5" aria-live="polite" aria-atomic="true">
        <div className="mb-1 text-sm opacity-85">{yearly ? "Annual total" : "Monthly total"}</div>
        <div className="text-xl">
          <Total config={config} price={price} />
        </div>
        {yearly && (
          <p className="mt-1 text-sm">{money(price.totalCents / 12)} / month equivalent</p>
        )}
      </div>
    </>
  );
}
