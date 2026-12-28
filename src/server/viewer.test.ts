import { beforeEach, describe, expect, it, vi } from "vitest";

const { session, header } = vi.hoisted(() => ({
  session: { value: null as null | { user: { id: string; name: string; role: string } } },
  header: { value: "" },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(header.value ? { "x-skif-path": header.value } : {}) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));
vi.mock("@/auth", () => ({ auth: async () => session.value }));
vi.mock("@/db/client", () => ({ getDb: () => null }));
vi.mock("./protectors", () => ({ getProtectorBySub: async () => null }));

import { getViewer, requireViewer } from "./viewer";

beforeEach(() => {
  session.value = null;
  header.value = "";
});

describe("requireViewer", () => {
  it("sends a signed-out person to sign in, and back to the page they opened", async () => {
    header.value = "/manage/complaints/27553a56?from=mail";
    await expect(requireViewer()).rejects.toThrow("to /signin?from=%2Fmanage%2Fcomplaints%2F27553a56%3Ffrom%3Dmail");
  });

  it("never carries an address outside this site", async () => {
    header.value = "//evil.example";
    await expect(requireViewer()).rejects.toThrow(/to \/signin$/);
  });
});

describe("Operations", () => {
  it("opens for an account that was given it, and for nobody else", async () => {
    session.value = { user: { id: "a", name: "", role: "customer" } };
    expect((await getViewer())?.isOps).toBe(false);
    session.value = { user: { id: "a", name: "", role: "admin" } };
    expect((await getViewer())?.isOps).toBe(true);
  });
});
