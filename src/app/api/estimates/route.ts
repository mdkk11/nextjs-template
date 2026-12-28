import { calculatePrice } from "@/features/pricing/model/calculate-price";
import { ConfigurationSchema } from "@/features/pricing/model/configuration";
import { EstimateErrorSchema, EstimateSchema } from "@/features/pricing/schema";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch((error: unknown) => {
    if (error instanceof SyntaxError) return null;
    throw error;
  });
  const parsed = ConfigurationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(EstimateErrorSchema.parse({ error: "invalid_configuration" }), {
      status: 400,
    });
  }
  const config = parsed.data;
  return Response.json(
    EstimateSchema.parse({ config, currency: "USD", price: calculatePrice(config) }),
  );
}
