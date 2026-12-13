"use client";

import { usePathname } from "next/navigation";
import { isPrivatePage } from "@/config/private-pages";
import { unlocalizedPath } from "@/i18n/locales";
import { FeedbackWidget } from "./feedback-widget";
import { NoFeedbackWidget } from "./no-feedback-widget";

/** The feedback widget on public pages, except those in private-pages.ts. */
export function PublicFeedback() {
  const path = unlocalizedPath(usePathname());
  return isPrivatePage(path) ? <NoFeedbackWidget /> : <FeedbackWidget />;
}
