import { answerMetrics, productMetrics } from "@bitbaum/adminkit/products";
import { getDb } from "@/db/client";
import { usage } from "@/server/usage";

export const dynamic = "force-dynamic";

/**
 * How many people use this product, for the owner's page of all products.
 * Counts only. Without the token, or while none is set, the answer is "not
 * found" and nothing is read.
 */
export const GET = (request: Request) =>
  answerMetrics(request, process.env.ADMIN_METRICS_TOKEN, async () => productMetrics({ app: "skif", report: await usage(getDb()) }));
