import { ChartIcon } from "@/components/icons/chart-icon";
import { CheckIcon } from "@/components/icons/check-icon";
import { HeadphonesIcon } from "@/components/icons/headphones-icon";
import { ScrollTextIcon } from "@/components/icons/scroll-text-icon";

import type { PricingConfiguration } from "../model/configuration";
import { addonIds, plans, type AddonId, type AddonOffer } from "../model/plans";
import { monthlyRate } from "./format";

const offerStatus = {
  included: (
    <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
      <CheckIcon size={15} />
      Included
    </span>
  ),
  unavailable: <span className="text-xs text-muted-foreground">Unavailable</span>,
} satisfies Record<Exclude<AddonOffer["kind"], "paid">, React.ReactNode>;

const options = {
  analytics: { label: "Analytics", Icon: ChartIcon },
  support: { label: "Priority support", Icon: HeadphonesIcon },
  audit: { label: "Audit logs", Icon: ScrollTextIcon },
};

export function Addons({
  config,
  onToggle,
}: {
  config: PricingConfiguration;
  onToggle: (id: AddonId) => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface px-5 py-2 shadow-xs sm:px-6">
      <h2 className="mt-3 mb-1 font-semibold">Add-ons</h2>
      <ul className="divide-y divide-border">
        {addonIds.map((id) => {
          const { label, Icon } = options[id];
          const offer = plans[config.plan].offers[id];
          const title = (
            <span className="flex items-center gap-2 text-sm font-medium">
              <Icon size={17} className="text-muted-foreground" />
              {label}
            </span>
          );
          const row = "flex items-center justify-between gap-1 py-3.5";
          return (
            <li key={id}>
              {offer.kind === "paid" ? (
                <label className={row + " cursor-pointer"}>
                  {title}
                  <span className="flex items-center gap-3 text-xs text-muted-foreground sm:text-sm">
                    +{monthlyRate(offer.monthlyCents, config.billing)} / mo
                    <input
                      className="size-4 cursor-pointer scroll-mb-28 accent-primary outline-offset-4"
                      type="checkbox"
                      checked={config.addons.includes(id)}
                      onChange={() => onToggle(id)}
                      aria-label={label}
                    />
                  </span>
                </label>
              ) : (
                <div className={row}>
                  {title}
                  {offerStatus[offer.kind]}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
