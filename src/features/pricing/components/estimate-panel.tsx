import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/icons/arrow-right-icon";
import { Button } from "@/components/ui/button/button";
import { Dialog } from "@/components/ui/dialog/dialog";

import type { createEstimate, EstimateResult } from "../api/create-estimate";
import type { PriceEstimate } from "../model/calculate-price";
import type { PricingConfiguration } from "../model/configuration";
import { Breakdown, Total } from "./breakdown";

type Status = { kind: "closed" | "preview" | "pending" } | EstimateResult;
const errors = {
  network: "Unable to reach the server. Check your connection and try again.",
  response: "The server returned an unexpected response. Please try again.",
  invalid: "This configuration is no longer valid. Review your plan and try again.",
};

type Props = {
  config: PricingConfiguration;
  price: PriceEstimate;
  disabled: boolean;
  request: typeof createEstimate;
};

export function EstimatePanel({ config, price, disabled, request }: Props) {
  const [status, setStatus] = useState<Status>({ kind: "closed" });
  const active = useRef<AbortController | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  function close() {
    active.current?.abort();
    active.current = null;
    setStatus({ kind: "closed" });
  }
  async function generate() {
    if (active.current || disabled) return;
    const controller = new AbortController();
    active.current = controller;
    setStatus({ kind: "pending" });
    const result = await request(config, controller.signal);
    if (!controller.signal.aborted) {
      active.current = null;
      setStatus(result);
    }
  }
  return (
    <>
      <aside className="sticky top-6 hidden self-start rounded-2xl bg-[#14233e] p-6 text-white shadow-lg shadow-slate-900/10 md:block lg:p-7">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Your estimate</h2>
          <span className="rounded-md bg-white/10 px-2 py-1 font-mono text-xs">USD</span>
        </div>
        <Breakdown config={config} price={price} />
        <Button
          className="mt-6 w-full py-3"
          disabled={disabled}
          onClick={(event) => {
            opener.current = event.currentTarget;
            void generate();
          }}
        >
          Generate estimate <ArrowRightIcon size={17} />
        </Button>
        <p className="mt-3 text-center text-xs text-slate-300">Estimate only · Taxes excluded</p>
      </aside>
      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-1 bg-[#14233e] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-[13px] text-white md:hidden">
        <div aria-live="polite">
          <Total config={config} price={price} />
        </div>
        <Button
          className="shrink-0 px-2.5 py-3 text-xs"
          onClick={(event) => {
            opener.current = event.currentTarget;
            setStatus({ kind: "preview" });
          }}
        >
          View breakdown
        </Button>
      </div>
      <Dialog.Root
        open={status.kind !== "closed"}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="z-20" />
          <Dialog.Viewport className="z-30">
            <Dialog.Popup className="max-h-[90dvh] overflow-auto rounded-2xl" finalFocus={opener}>
              <Dialog.Title>
                {status.kind === "success"
                  ? "Estimate generated"
                  : status.kind === "preview"
                    ? "Price breakdown"
                    : "Generate estimate"}
              </Dialog.Title>
              <Dialog.Description>
                {status.kind === "success"
                  ? "Recalculated on the server. Prices in USD, before tax."
                  : "Prices in USD, before tax."}
              </Dialog.Description>
              <div className="my-5">
                {status.kind === "success" ? (
                  <Breakdown config={status.estimate.config} price={status.estimate.price} />
                ) : (
                  <Breakdown config={config} price={price} />
                )}
              </div>
              {status.kind === "pending" && (
                <output className="mb-4 block text-sm">Generating estimate…</output>
              )}
              {status.kind === "error" && (
                <p role="alert" className="mb-4 text-sm text-red-700">
                  {errors[status.reason]}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Dialog.Close>Close</Dialog.Close>
                {(status.kind === "preview" || status.kind === "error") && (
                  <Button disabled={disabled} onClick={() => void generate()}>
                    {status.kind === "preview" ? "Generate estimate" : "Try again"}
                  </Button>
                )}
              </div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
