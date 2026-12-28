import { spacedCode, type RenderedAuthMail } from "@bitbaum/accountkit/auth/mail";
import type { AuthMailExtra, AuthMailKind } from "@bitbaum/accountkit/auth/server";
import { renderMail, type MailBlock } from "@bitbaum/mail-kit";
import { brand } from "@/config/brand";
import { MAIL_LOOK } from "@/config/mail-look";

const COPY: Record<AuthMailKind, { heading: string; lead: string; action: string }> = {
  verify: {
    heading: `Confirm your email for ${brand.name}`,
    lead: "One tap, and this address belongs to your account.",
    action: "Confirm my email",
  },
  magicLink: {
    heading: `Sign in to ${brand.name}`,
    lead: "This opens your account. The link works for 10 minutes.",
    action: "Sign in",
  },
  reset: {
    heading: `Reset your ${brand.name} password`,
    lead: "Choose a new password. Until you do, the old one keeps working.",
    action: "Choose a new password",
  },
};

/** The mails accounts send (AccountKit's transport and checks, our layout). */
export function renderAccountMail(kind: AuthMailKind, url: string, extra: AuthMailExtra = {}): RenderedAuthMail {
  const copy = COPY[kind];
  const blocks: MailBlock[] = [
    { type: "paragraph", text: copy.lead },
    { type: "button", label: copy.action, url },
  ];
  if (kind === "magicLink" && extra.code) {
    blocks.push({ type: "code", code: spacedCode(extra.code), label: "On another device? Type this code on the page where you asked for the link." });
  }
  const mail = renderMail(MAIL_LOOK, {
    lang: "en",
    preheader: copy.lead,
    heading: copy.heading,
    blocks,
    footer: { reason: "You got this because someone typed your address on our sign-in page. If it wasn't you, ignore it: nothing changes.", unsubscribe: null },
  });
  return { subject: copy.heading, ...mail };
}
