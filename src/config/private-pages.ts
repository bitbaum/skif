/**
 * Public pages that show what a person keeps on their own phone (contacts,
 * incidents, device details), a friend's alert, or a complaint. The feedback
 * widget can carry a page's text to Loki, so it never loads on these.
 */
const PRIVATE = ["/emergency", "/for-a-friend", "/checkin", "/act/after-a-theft", "/complain"];

export function isPrivatePage(path: string): boolean {
  return PRIVATE.some((p) => path === p || path.startsWith(`${p}/`));
}
