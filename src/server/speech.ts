import "server-only";
import { looksLikeSilence, speechChain, speechConfigured as configured } from "@bitbaum/ai-kit";

/**
 * Where a spoken description goes to become text. The models, their vendor and
 * the list of sentences Whisper writes over silence are the shared AI
 * package's (`@bitbaum/ai-kit` speech): this product kept its own copy of all
 * three until 2026-12-26, and the copy knew fewer of those sentences.
 */
export { speechChain };

export function speechConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return configured(env);
}

/** Whisper never answers "nothing": given silence it writes the likeliest
 * caption, often a subtitle credit. Typing that into someone's application
 * would be words they never said, so these count as silence. */
export function heardNothing(text: string): boolean {
  return text.trim() === "" || looksLikeSilence(text);
}
