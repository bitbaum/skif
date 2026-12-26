import { NoFeedbackWidget } from "@/components/no-feedback-widget";

/** A plan several people share. A Loki report carries the page's text away,
 * and one member cannot agree to that for the others, so the widget never
 * loads here (src/config/feedback.ts). */
export default function GroupsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NoFeedbackWidget />
      {children}
    </>
  );
}
