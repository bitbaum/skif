import { invitationPage } from "@bitbaum/adminkit/react";
import "@bitbaum/adminkit/styles.css";
import type { Metadata } from "next";
import Link from "next/link";
import { NoFeedbackWidget } from "@/components/no-feedback-widget";
import { MANAGE, office } from "@/config/manage";
import { signInTo } from "@/config/site";
import { getDb } from "@/db/client";
import { managersOn } from "@/server/managers";
import { requireViewer } from "@/server/viewer";
import { accept } from "../actions";

// The address holds the invitation: no other site is told it.
export const metadata: Metadata = { title: "Invitation", referrer: "no-referrer", robots: { index: false } };

/** Where an invitation to run this product lands. Opening it changes nothing. */
export default async function Join({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const viewer = await requireViewer();
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";
  return (
    <>
      <NoFeedbackWidget />
      {await invitationPage({
        product: office.product,
        token,
        peek: (value) => managersOn(getDb()).peek(value).catch(() => null),
        user: { name: viewer.name },
        homeHref: "/",
        signInHref: signInTo(`${MANAGE}/join?t=${encodeURIComponent(token)}`, "sign-in"),
        accept: accept.bind(null, token),
        Link,
      })}
    </>
  );
}
