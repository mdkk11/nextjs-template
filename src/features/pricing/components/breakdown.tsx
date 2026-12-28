import type { PriceEstimate } from "../model/calculate-price";
import type { PricingConfiguration } from "../model/configuration";
import { billingTerms, plans } from "../model/plans";
import { billingLabels, money } from "./format";

type Props = { config: PricingConfiguration; price: PriceEstimate };

export function Total({ config, price }: Props) {
  return (
    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
      <strong className="text-[1.9em] leading-tight font-semibold tracking-tight tabular-nums">
        {money(price.totalCents)}
      </strong>
      <span className="text-sm opacity-80">/ {billingLabels[config.billing].period}</span>
    </span>
  );
}

export function Breakdown({ config, price }: Props) {
  const { months, discountPercent } = billingTerms[config.billing];
  const { adjective } = billingLabels[config.billing];
  const plan = plans[config.plan];
  const rows = [
    [`${plan.name} · ${config.seats} ${config.seats === 1 ? "seat" : "seats"}`, price.seatsCents],
    [`Extra storage · ${config.storageGb - plan.includedGb} GB`, price.storageCents],
    [`Add-ons (${config.addons.length})`, price.addonsCents],
  ] as const;
  return (
    <>
      {discountPercent > 0 && (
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
          <dt>{months > 1 ? `${months}-month subtotal` : "Monthly subtotal"}</dt>
          <dd className="font-mono">{money(price.totalCents + price.discountCents)}</dd>
        </div>
        {discountPercent > 0 && (
          <div className="flex justify-between">
            <dt>
              {adjective} savings ({discountPercent}%)
            </dt>
            <dd className="font-mono">
              {price.discountCents > 0 ? "−" : ""}
              {money(price.discountCents)}
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-5 border-t border-current/20 pt-5" aria-live="polite" aria-atomic="true">
        <div className="mb-1 text-sm opacity-85">{adjective} total</div>
        <div className="text-xl">
          <Total config={config} price={price} />
        </div>
        {months > 1 && (
          <p className="mt-1 text-sm">{money(price.totalCents / months)} / month equivalent</p>
        )}
      </div>
    </>
  );
}
