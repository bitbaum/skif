import { describe, expect, it, vi } from "vitest";
import { RECORDING_WORDS } from "@/config/text/recording";
import { openMicrophone, recordingRules, SWISS_RECORDING_LAW } from "./record";

describe("recording on request", () => {
  it("does not even ask for the microphone before everyone agreed", async () => {
    const getUserMedia = vi.fn(async () => ({}) as MediaStream);
    await expect(openMicrophone({ othersAgreed: false }, { getUserMedia })).rejects.toThrow();
    expect(getUserMedia).not.toHaveBeenCalled();
    await openMicrophone({ othersAgreed: true }, { getUserMedia });
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true });
  });

  it("claims Swiss law only for Switzerland, with its source", () => {
    expect(recordingRules("CH")).toBe("switzerland");
    expect(recordingRules("IT")).toBe("elsewhere");
    for (const law of SWISS_RECORDING_LAW) expect(law.url).toMatch(/^https:\/\/solon\.orangecat\.ch\/law\/.+art_179_(bis|ter)$/);
  });

  it("never suggests hidden recording", () => {
    for (const words of Object.values(RECORDING_WORDS)) expect(Object.values(words).join(" ")).not.toMatch(/covert|secretly|hidden|heimlich|unbemerkt|à l'insu|discrètement|di nascosto/i);
  });
});
