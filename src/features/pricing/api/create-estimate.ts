import type { PricingConfiguration } from "../model/configuration";
import { pricingQuery } from "../model/pricing-url";
import { EstimateErrorSchema, EstimateSchema, type Estimate } from "../schema";

export type EstimateResult =
  | { kind: "success"; estimate: Estimate }
  | { kind: "error"; reason: "network" | "invalid" | "response" };

export async function createEstimate(
  config: PricingConfiguration,
  signal: AbortSignal,
): Promise<EstimateResult> {
  let response: Response;
  try {
    response = await fetch("/api/estimates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
      signal,
    });
  } catch {
    return { kind: "error", reason: "network" };
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { kind: "error", reason: "response" };
  }
  if (!response.ok) {
    const error = EstimateErrorSchema.safeParse(body);
    return {
      kind: "error",
      reason: response.status === 400 && error.success ? "invalid" : "response",
    };
  }
  const result = EstimateSchema.safeParse(body);
  if (!result.success || pricingQuery(result.data.config) !== pricingQuery(config))
    return { kind: "error", reason: "response" };
  return { kind: "success", estimate: result.data };
}
