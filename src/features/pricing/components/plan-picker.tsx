import { CheckIcon } from "@/components/icons/check-icon";
import { cn } from "@/lib/cn";

import type { PricingConfiguration } from "../model/configuration";
import { planIds, plans, yearlyDiscountPercent, type PlanId } from "../model/plans";
import { monthlyRate } from "./format";

const layers = { starter: 1, pro: 2, business: 3 } satisfies Record<PlanId, number>;

function PlanMark({ plan }: { plan: PlanId }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 60" className="size-10 shrink-0 sm:size-12">
      {Array.from({ length: layers[plan] }, (_, i) => (
        <g
          key={i}
          transform={`translate(0 ${14 + (layers[plan] - 1) * 5 - i * 10})`}
          stroke="#275bea"
          strokeLinejoin="round"
          strokeWidth="1.4"
        >
          <path d="M5 14 32 28 59 14v6L32 34 5 20Z" fill="#5787ff" />
          <path d="m5 14 27 14v6L5 20Z" fill="#a5c1ff" />
          <path d="M5 14 32 0 59 14 32 28Z" fill={i === layers[plan] - 1 ? "#e5eeff" : "#adc9ff"} />
          <path
            d="m14 9 27 14m-18-18 27 14M14 19 41 5M23 23 50 9"
            strokeWidth=".85"
            strokeOpacity=".5"
          />
        </g>
      ))}
    </svg>
  );
}

type Props = {
  config: PricingConfiguration;
  onPlanChange: (id: PlanId) => void;
  onBillingChange: (value: PricingConfiguration["billing"]) => void;
};

export function PlanPicker({ config, onPlanChange, onBillingChange }: Props) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            Pricing calculator
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Choose a plan and tailor it to your team.
          </p>
        </div>
        <fieldset
          aria-label="Billing cycle"
          className="flex rounded-xl bg-slate-200/70 p-1 text-sm font-medium"
        >
          {(["monthly", "yearly"] as const).map((value) => (
            <button
              type="button"
              key={value}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-muted-foreground aria-pressed:bg-white aria-pressed:text-foreground aria-pressed:shadow-sm"
              aria-pressed={config.billing === value}
              onClick={() => onBillingChange(value)}
            >
              {value === "monthly" ? (
                "Monthly"
              ) : (
                <>
                  Yearly{" "}
                  <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">
                    Save {yearlyDiscountPercent}%
                  </span>
                </>
              )}
            </button>
          ))}
        </fieldset>
      </div>
      <fieldset className="mt-6 grid min-w-0 gap-2 sm:grid-cols-3 sm:gap-4">
        <legend className="sr-only">Plan</legend>
        {planIds.map((id) => {
          const plan = plans[id];
          const selected = config.plan === id;
          return (
            <label
              key={id}
              className={cn(
                "relative flex cursor-pointer items-center gap-3 rounded-2xl border bg-surface px-3 py-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary sm:block sm:p-5",
                selected
                  ? "border-primary bg-blue-50/70 ring-1 ring-primary"
                  : "border-border shadow-xs hover:border-blue-300",
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name="plan"
                checked={selected}
                aria-label={plan.name}
                aria-describedby={id + "-details"}
                onChange={() => onPlanChange(id)}
              />
              <div
                className={cn(
                  "absolute top-1/2 right-3 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border sm:top-5 sm:right-5 sm:translate-y-0",
                  selected ? "border-primary bg-primary text-white" : "border-slate-300 bg-surface",
                )}
              >
                {selected && <CheckIcon size={13} strokeWidth={3} />}
              </div>
              <div className="flex items-center gap-2.5">
                <PlanMark plan={id} />
                <span className="text-base font-semibold tracking-tight sm:text-lg">
                  {plan.name}
                </span>
              </div>
              <div
                id={id + "-details"}
                className="ml-auto pr-7 text-right sm:mt-3 sm:pr-0 sm:text-left"
              >
                <span className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {monthlyRate(plan.seatCents, config.billing)}
                </span>
                <span className="ml-1 text-xs text-muted-foreground sm:text-sm">
                  {plan.seatCents === 0 ? "/ mo" : "/ seat / mo"}
                </span>
                <p className="mt-0.5 text-xs text-muted-foreground sm:mt-1 sm:text-sm">
                  {plan.maxSeats === 1 ? "1 seat" : `Up to ${plan.maxSeats} seats`} ·{" "}
                  {plan.includedGb} GB<span className="hidden lg:inline"> included</span>
                </p>
              </div>
            </label>
          );
        })}
      </fieldset>
    </>
  );
}
