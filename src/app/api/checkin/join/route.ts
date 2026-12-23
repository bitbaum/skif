import { getDb } from "@/db/client";
import { joinCheckin, joining } from "@/server/checkin";
import { pushPublicKey } from "@/server/push";
import { checkRateLimit } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

/** A contact subscribes, holding the invite link. */
export async function POST(request: Request) {
  if (!pushPublicKey()) return new Response(null, { status: 404 });
  const limited = await checkRateLimit("CHECKIN");
  if (!limited.success) return Response.json({ error: limited.error }, { status: 429 });
  const parsed = joining.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  return (await joinCheckin(getDb(), parsed.data)) ? Response.json({}) : new Response(null, { status: 404 });
}
