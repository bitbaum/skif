import { getDb } from "@/db/client";
import { cancelCheckin, contactCount, createCheckin, newCheckin } from "@/server/checkin";
import { pushPublicKey } from "@/server/push";
import { checkRateLimit } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

const off = () => new Response(null, { status: 404 });

function credentials(request: Request): [string, string] {
  return [request.headers.get("x-checkin-id") ?? "", request.headers.get("authorization")?.replace(/^Bearer /, "") ?? ""];
}

/** Arm a check-in. No account: the secret it returns is the only key to it. */
export async function POST(request: Request) {
  if (!pushPublicKey()) return off();
  const limited = await checkRateLimit("CHECKIN");
  if (!limited.success) return Response.json({ error: limited.error }, { status: 429 });
  const parsed = newCheckin(new Date()).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  return Response.json(await createCheckin(getDb(), parsed.data));
}

export async function GET(request: Request) {
  const contacts = await contactCount(getDb(), ...credentials(request));
  return contacts === null ? off() : Response.json({ contacts });
}

/** "I'm fine". Works with the channel switched off too. */
export async function DELETE(request: Request) {
  return (await cancelCheckin(getDb(), ...credentials(request))) ? Response.json({}) : off();
}
