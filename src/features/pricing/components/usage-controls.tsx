import { useState } from "react";

import { HardDriveIcon } from "@/components/icons/hard-drive-icon";
import { MinusIcon } from "@/components/icons/minus-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { Button } from "@/components/ui/button/button";
import { Input } from "@/components/ui/input/input";

import type { PricingConfiguration } from "../model/configuration";
import { plans, storageStepGb, storageStepCents } from "../model/plans";
import { monthlyRate } from "./format";

type Props = {
  config: PricingConfiguration;
  onSeatsChange: (value: number | null) => void;
  onStorageChange: (gb: number) => void;
};

export function UsageControls({ config, onSeatsChange, onStorageChange }: Props) {
  const { seats, storageGb } = config;
  const { maxSeats, includedGb, maxGb } = plans[config.plan];
  const [draft, setDraft] = useState(String(seats));
  function validSeatCount(value: string) {
    return /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= maxSeats;
  }
  const valid = validSeatCount(draft);
  function edit(text: string) {
    setDraft(text);
    onSeatsChange(validSeatCount(text) ? Number(text) : null);
  }
  const fixed = maxGb === includedGb;
  const percent = fixed ? 0 : (100 * (storageGb - includedGb)) / (maxGb - includedGb);
  return (
    <section
      aria-label="Team and storage"
      className="rounded-2xl border border-border bg-surface px-5 shadow-xs sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-5">
        <div>
          <label htmlFor="seats" className="flex items-center gap-2 font-semibold">
            <UsersIcon size={18} className="text-muted-foreground" />
            Team size
          </label>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {maxSeats === 1 ? "1 seat included" : `1–${maxSeats} seats`}
          </p>
        </div>
        <div className="flex items-center rounded-lg border border-slate-300">
          <Button
            className="size-10 p-0"
            variant="ghost"
            aria-label="Remove seat"
            disabled={maxSeats === 1 || (valid && seats === 1)}
            onClick={() => edit(String(Math.max(1, seats - 1)))}
          >
            <MinusIcon size={16} />
          </Button>
          <Input
            id="seats"
            className="h-10 w-14 rounded-none border-x border-y-0 bg-slate-50 px-1 text-center text-base font-semibold tabular-nums"
            inputMode="numeric"
            value={draft}
            onChange={(event) => edit(event.target.value)}
            disabled={maxSeats === 1}
            aria-invalid={!valid}
            aria-describedby={!valid ? "seat-error" : undefined}
          />
          <Button
            className="size-10 p-0"
            variant="ghost"
            aria-label="Add seat"
            disabled={maxSeats === 1 || (valid && seats === maxSeats)}
            onClick={() => edit(String(Math.min(maxSeats, seats + 1)))}
          >
            <PlusIcon size={16} />
          </Button>
        </div>
        {!valid && (
          <p role="alert" className="w-full text-sm text-red-700" id="seat-error">
            Enter a whole number from 1 to {maxSeats}.
          </p>
        )}
      </div>
      <div className="py-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor={fixed ? undefined : "storage"}
            className="flex items-center gap-2 font-semibold"
          >
            <HardDriveIcon size={18} className="text-muted-foreground" />
            Storage
          </label>
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-sm font-semibold text-blue-700 tabular-nums">
            {storageGb.toLocaleString("en-US")} GB
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          {includedGb} GB included
          {!fixed &&
            ` · ${monthlyRate(storageStepCents, config.billing)} per extra ${storageStepGb} GB / mo`}
        </p>
        {!fixed && (
          <>
            <input
              id="storage"
              type="range"
              className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full accent-primary outline-offset-8 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:ring-3 [&::-webkit-slider-thumb]:ring-white"
              style={{
                background: `linear-gradient(to right,var(--color-primary) ${percent}%, #e2e8f0 ${percent}%)`,
              }}
              min={includedGb}
              step={storageStepGb}
              max={maxGb}
              value={storageGb}
              aria-valuetext={`${storageGb} GB`}
              onChange={(event) => onStorageChange(event.target.valueAsNumber)}
            />
            <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
              <span>{includedGb} GB</span>
              <span>{maxGb.toLocaleString("en-US")} GB</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
