import { emergencyNumbersText } from "@/config/emergency";
import { Card } from "./ui";

/** What sharing a plan shows the others, and what it never does. Said before
 * someone starts one, joins one, or answers. */
export function SharingTerms() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <section>
        <h3 className="mb-2 text-sm font-semibold">The others see</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>The name you give here, and whether you have answered.</li>
          <li>The plan: every worry in it and every limit it keeps, never whose they are.</li>
          <li>Nothing after you leave. They can take you out only if all of them agree, and then you are told.</li>
        </ul>
      </section>
      <section>
        <h3 className="mb-2 text-sm font-semibold">They never see</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Your own plans, places, bookings and case files.</li>
          <li>Which answers are yours. In a small household they can often guess, so put in only what you are happy to share.</li>
        </ul>
      </section>
    </div>
  );
}

/** A shared plan must never put someone at risk from a person they share it
 * with. Shown to everybody, so seeing it says nothing about anyone. */
export function AfraidAtHome() {
  return (
    <Card title="Worried about someone you live with?" className="mb-6">
      <p className="text-sm">
        Then keep it out of a shared plan. Make a plan of your own instead: only you can open it. Victim support centres
        (Opferhilfe) in Switzerland help for free and in confidence. In danger, call {emergencyNumbersText()}.
      </p>
    </Card>
  );
}
