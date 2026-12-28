import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { buttonClass, PageHeader } from "@/components/ui";
import { OPS_ACCESS_PAGE } from "@/config/ops-alerts";
import { readOpsLink } from "@/server/ops-access";
import { requireViewer } from "@/server/viewer";
import { openOpsAction } from "./actions";

export const metadata: Metadata = { title: "Operations", robots: { index: false }, referrer: "no-referrer" };

/** Where the mailed link lands. It only asks; the button does it. */
export default async function OpenOperationsPage({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const viewer = await requireViewer();
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : undefined;
  const request = readOpsLink(token);
  if (!request || request.accountId !== (await auth())?.user.accountId) {
    const { title, body, action } = OPS_ACCESS_PAGE.invalid;
    return (
      <div className="max-w-xl">
        <PageHeader title={title} lead={body} />
        <Link href="/manage/operations" className={buttonClass.primary}>
          {action}
        </Link>
      </div>
    );
  }
  const { title, body, account, action } = OPS_ACCESS_PAGE.confirm;
  return (
    <div className="max-w-xl">
      <PageHeader title={title} lead={body} />
      {viewer.name && (
        <p className="mb-6 text-fg-secondary">
          {account} <strong className="text-fg-primary">{viewer.name}</strong>.
        </p>
      )}
      <form action={openOpsAction}>
        <input type="hidden" name="t" value={token} />
        <button type="submit" className={buttonClass.primary}>
          {action}
        </button>
      </form>
    </div>
  );
}
