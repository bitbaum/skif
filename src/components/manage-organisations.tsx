import Link from "next/link";
import { ORG_STAGES, type OrgStage } from "@/config/organisations";
import { organisationWords } from "@/config/text/organisations";
import { getDb } from "@/db/client";
import { listOrganisations } from "@/server/organisations";
import { Badge, ButtonLink, Card, Empty, formatWhen } from "./ui";

export const STAGE_LABELS: Record<OrgStage, string> = {
  ASKED: "Asked",
  TALKING: "Talking",
  PILOT: "Pilot",
  CUSTOMER: "Customer",
  ENDED: "Ended",
};

/** The back office's Organisations screen: who asked, by how far they are. */
export async function OrganisationsScreen() {
  const words = organisationWords("en");
  const all = await listOrganisations(getDb());
  if (all.length === 0) {
    return (
      <div className="space-y-4">
        <Empty>Nobody has asked yet. Requests come from the page for organisations.</Empty>
        <ButtonLink variant="secondary" href="/business">
          See that page
        </ButtonLink>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      {ORG_STAGES.map((stage) => {
        const here = all.filter((o) => o.stage === stage);
        return here.length === 0 ? null : (
          <Card key={stage} title={`${STAGE_LABELS[stage]} (${here.length})`}>
            <ul className="divide-y divide-line">
              {here.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <Link href={`/manage/organisations/${o.id}`} className="inline-flex min-h-11 min-w-0 items-center font-medium text-accent underline [overflow-wrap:anywhere]">
                    {o.name}
                  </Link>
                  <Badge>{words.kinds[o.kind].name}</Badge>
                  {!o.closedAt && <Badge tone="warn">Waits for an answer</Badge>}
                  <span className="text-sm text-muted">{formatWhen(o.createdAt)}</span>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
