import { PricingCalculator } from "@/features/pricing/components/pricing-calculator";
import { restorePricing } from "@/features/pricing/model/pricing-url";

export const metadata = { title: "Pricing calculator · Frontend Template" };

export default async function ExamplePage({ searchParams }: PageProps<"/example">) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) for (const item of value) params.append(key, item);
    else if (value !== undefined) params.append(key, value);
  }
  return <PricingCalculator syncUrl initial={restorePricing(params.toString())} />;
}
