import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

// next-intl imports "next/server" in a way only the bundler resolves; the language
// half of the proxy is its own.
vi.mock("next-intl/middleware", () => ({ default: () => () => new Response() }));

import { REQUESTED_PATH_HEADER } from "./i18n/requested-path";
import proxy, { config } from "./proxy";

const ORIGIN = "https://skif.example.test";
const told = (path: string, headers?: HeadersInit) =>
  proxy(new NextRequest(`${ORIGIN}${path}`, { headers })).headers.get(`x-middleware-request-${REQUESTED_PATH_HEADER}`);

describe("the path a signed-in page is told", () => {
  it("is the page that was asked for, with its query", () => {
    expect(told("/manage/complaints/27553a56")).toBe("/manage/complaints/27553a56");
    expect(told("/groups/join?code=a%26b&_rsc=1x")).toBe("/groups/join?code=a%26b");
  });

  it("never comes from the client", () => {
    expect(told("/manage/operations", { [REQUESTED_PATH_HEADER]: "https://evil.example" })).toBe("/manage/operations");
  });

  it("is only for signed-in pages, and those reach the proxy", () => {
    expect(told("/act")).toBeNull();
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    for (const path of ["/manage/complaints/1", "/groups/1", "/bookings", "/account", "/act"]) expect(matcher.test(path), path).toBe(true);
    for (const path of ["/api/health", "/_next/static/x.js", "/app-icons/icon-192.png"]) expect(matcher.test(path), path).toBe(false);
  });
});
