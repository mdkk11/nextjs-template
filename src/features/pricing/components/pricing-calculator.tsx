"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ArrowLeftIcon } from "@/components/icons/arrow-left-icon";
import { ResetIcon } from "@/components/icons/reset-icon";
import { Button } from "@/components/ui/button/button";

import { createEstimate } from "../api/create-estimate";
import { calculatePrice } from "../model/calculate-price";
import {
  changePlan,
  ConfigurationSchema,
  initialConfiguration,
  type PricingConfiguration,
} from "../model/configuration";
import { plans, type PlanId } from "../model/plans";
import { pricingQuery, restorePricing } from "../model/pricing-url";
import { Addons } from "./addons";
import { EstimatePanel } from "./estimate-panel";
import { PlanPicker } from "./plan-picker";
import { ShareLink } from "./share-link";
import { UsageControls } from "./usage-controls";

function replaceQuery(config: PricingConfiguration) {
  const url = new URL(window.location.href);
  url.search = pricingQuery(config);
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}

type Props = {
  initial?: ReturnType<typeof restorePricing>;
  request?: typeof createEstimate;
  copy?: (url: string) => Promise<void>;
  syncUrl?: boolean;
};

const adjustmentNotice = "We adjusted the shared settings to fit the available plans.";
const defaultEntry = { config: initialConfiguration, adjusted: false };
function copyLink(url: string) {
  return navigator.clipboard.writeText(url);
}

export function PricingCalculator({
  initial = defaultEntry,
  request = createEstimate,
  copy = copyLink,
  syncUrl = false,
}: Props) {
  const [config, setConfig] = useState(initial.config);
  const [notice, setNotice] = useState(initial.adjusted ? adjustmentNotice : "");
  const [invalid, setInvalid] = useState(false);
  const [revision, setRevision] = useState(0);
  const query = pricingQuery(config);
  const price = calculatePrice(config);

  useEffect(() => {
    if (!syncUrl) return undefined;
    function restore() {
      const restored = restorePricing(window.location.search);
      setConfig(restored.config);
      setNotice(restored.adjusted ? adjustmentNotice : "");
      setInvalid(false);
      setRevision((n) => n + 1);
      replaceQuery(restored.config);
    }
    // A cached route can remount with older server props after browser navigation.
    if (window.location.search.slice(1) !== pricingQuery(initial.config)) restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [initial, syncUrl]);

  function update(next: PricingConfiguration, message = "") {
    setConfig(next);
    setNotice(message);
    if (syncUrl) replaceQuery(next);
  }
  function selectPlan(plan: PlanId) {
    const next = changePlan(config, plan);
    const changes = [];
    if (next.seats !== config.seats) changes.push(`team size to ${next.seats}`);
    if (next.storageGb !== config.storageGb) changes.push(`storage to ${next.storageGb} GB`);
    if (next.addons.length !== config.addons.length) changes.push("paid add-ons to match the plan");
    setInvalid(false);
    update(next, changes.length ? `Adjusted ${changes.join(", ")} for ${plans[plan].name}.` : "");
  }
  return (
    <div className="min-h-dvh pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight hover:text-primary"
          >
            <ArrowLeftIcon size={16} />
            <span className="hidden sm:inline">Frontend Template</span>
            <span className="sm:hidden">Home</span>
          </Link>
          <div className="flex gap-1 sm:gap-3">
            <Button
              variant="ghost"
              className="px-2 text-muted-foreground"
              onClick={() => {
                setRevision((n) => n + 1);
                setInvalid(false);
                update(initialConfiguration);
              }}
            >
              <ResetIcon size={15} />
              Reset
            </Button>
            <ShareLink
              key={query + String(invalid) + revision}
              query={query}
              disabled={invalid}
              copy={copy}
            />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-8 sm:pt-9">
        <PlanPicker
          config={config}
          onPlanChange={selectPlan}
          onBillingChange={(billing) => update(ConfigurationSchema.parse({ ...config, billing }))}
        />
        <output className="block text-sm font-medium text-blue-800 not-empty:mt-4">{notice}</output>
        <div className="mt-5 grid gap-4 md:grid-cols-[1.45fr_1fr] lg:gap-6">
          <div className="grid gap-4">
            <UsageControls
              key={config.plan + revision}
              config={config}
              onSeatsChange={(seats) => {
                setInvalid(seats === null);
                if (seats !== null) update(ConfigurationSchema.parse({ ...config, seats }));
              }}
              onStorageChange={(storageGb) =>
                update(ConfigurationSchema.parse({ ...config, storageGb }))
              }
            />
            <Addons
              config={config}
              onToggle={(id) => {
                const addons = config.addons.includes(id)
                  ? config.addons.filter((other) => other !== id)
                  : [...config.addons, id];
                update(ConfigurationSchema.parse({ ...config, addons }));
              }}
            />
          </div>
          <EstimatePanel
            key={query}
            config={config}
            price={price}
            request={request}
            disabled={invalid}
          />
        </div>
      </main>
    </div>
  );
}
