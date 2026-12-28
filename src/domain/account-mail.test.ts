import { describe, expect, it } from "vitest";
import { renderAccountMail } from "./account-mail";

const URL_ = "https://skif.example.org/api/auth/x?token=abc&callbackURL=%2Fops";

describe("renderAccountMail", () => {
  it.each(["verify", "magicLink", "reset"] as const)("%s carries its link as a button and as text", (kind) => {
    const mail = renderAccountMail(kind, URL_);
    expect(mail.subject).toContain("Skif");
    expect(mail.text).toContain(URL_);
    expect(mail.html).toContain(URL_.replace(/&/g, "&amp;"));
  });

  it("prints the sign-in code, for another device", () => {
    const mail = renderAccountMail("magicLink", URL_, { code: "123456" });
    expect(mail.text).toContain("123 456");
    expect(mail.html).toContain("123 456");
  });
});
