/**
 * Steps Operations ticks on a booking, behind SKIF_FEATURE_LOANER_DEVICE.
 * A record of what was done, by whom and when (the audit log): no price, no
 * device list and no promise that either is available.
 */
export const OPS_STEPS = [
  { key: "LOANER", action: "LOANER_HANDED_OVER", label: "Loaner device handed over" },
  { key: "ESCORT", action: "ESCORTED", label: "Escort to where they need to go (shop, police post, home)" },
] as const;
export type OpsStepKey = (typeof OPS_STEPS)[number]["key"];
export const OPS_STEP_KEYS = OPS_STEPS.map((s) => s.key) as [OpsStepKey, ...OpsStepKey[]];
