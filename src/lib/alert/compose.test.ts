import { describe, expect, it } from "vitest";
import { causiusLang, causiusStopUrl, channelLink, composeAlert, dialable, type Located } from "./compose";

const at = new Date("2026-12-13T21:05:00Z");
const fix = { lat: 47.376912, lon: 8.541694, at: "2026-12-13T20:40:00Z" };
const compose = (preset: "stopped" | "detained" | "robbed", located: Located, lang: "de" | "en" = "en") =>
  composeAlert({ preset, lang, at, located, origin: "https://skif.example", timeZone: "Europe/Zurich" });

describe("the alert message", () => {
  it("maps French and Italian to English for Causius", () => {
    expect(["de", "en", "fr", "it"].map(causiusLang)).toEqual(["de", "en", "en", "en"]);
  });

  it("builds the Causius screen link per preset", () => {
    expect(causiusStopUrl("stopped", "de")).toBe("https://causius.orangecat.ch/de/stopped?step=id");
    expect(causiusStopUrl("detained", "it")).toBe("https://causius.orangecat.ch/en/stopped?step=held");
  });

  it("carries the time, a fresh position, the friend page and the rights link", () => {
    const text = compose("stopped", { fix, fresh: true });
    expect(text).toContain("22:05");
    expect(text).toContain("https://www.openstreetmap.org/?mlat=47.37691&mlon=8.54169#map=17/47.37691/8.54169");
    expect(text).toContain("https://skif.example/for-a-friend");
    expect(text).toContain("/en/stopped?step=id");
  });

  it("says when an old position was last known", () => {
    expect(compose("detained", { fix, fresh: false })).toContain("last known at 21:40");
    expect(compose("detained", null)).toContain("My location is not available.");
  });

  it("links the theft kit, not Causius, after a robbery", () => {
    const text = compose("robbed", null, "de");
    expect(text).toContain("https://skif.example/de/act/after-a-theft");
    expect(text).not.toContain("causius");
  });

  it("hands the text to the chosen app without sending it", () => {
    expect(dialable("0041 79 000 00 00")).toBe("+41790000000");
    expect(channelLink("sms", "+41 79 000 00 00", "a b")).toBe("sms:+41790000000?&body=a%20b");
    expect(channelLink("whatsapp", "+41 79 000 00 00", "a")).toBe("https://wa.me/41790000000?text=a");
    expect(channelLink("signal", "079 000", "a")).toBe("https://signal.me/");
  });
});
