/**
 * The page a request is for, handed from src/proxy.ts to the signed-in pages.
 * A layout cannot see its own URL, so without this `requireViewer` could only
 * send a signed-out person to /signin, and the link they had opened (an
 * alert, an invitation, a booking) was forgotten.
 */
export const REQUESTED_PATH_HEADER = "x-skif-path";

/** Path and query as the reader asked for them, without Next's own parameter. */
export function requestedPath(url: { pathname: string; searchParams: URLSearchParams }): string {
  const query = new URLSearchParams(url.searchParams);
  query.delete("_rsc");
  const q = query.toString();
  return q ? `${url.pathname}?${q}` : url.pathname;
}
