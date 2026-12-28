import type { Harness } from "../core/contracts.ts";
import { SpendBenchError } from "../core/errors.ts";
import { ClaudeCodeHarness } from "./claude-code.ts";
import { CodexHarness } from "./codex.ts";

/** The first one is the default. */
const HARNESSES: Harness[] = [new ClaudeCodeHarness(), new CodexHarness()];

/** Finds a harness and a provider that work together. Either may be left out, and then follows from the other. */
export function selectHarness(id?: string, provider?: string): { harness: Harness; provider: string } {
  const providers = [...new Set(HARNESSES.flatMap((h) => h.providers))];
  if (provider !== undefined && !providers.includes(provider)) {
    throw new SpendBenchError(`Unknown provider "${provider}". Available: ${providers.join(", ")}`);
  }
  if (id !== undefined && !HARNESSES.some((h) => h.id === id)) {
    throw new SpendBenchError(`Unknown harness "${id}". Available: ${HARNESSES.map((h) => h.id).join(", ")}`);
  }
  const harness = HARNESSES.find((h) => (id === undefined || h.id === id) && (provider === undefined || h.providers.includes(provider)));
  if (!harness) {
    const supported = HARNESSES.find((h) => h.id === id)!.providers;
    throw new SpendBenchError(`Harness "${id}" does not support provider "${provider}". Available: ${supported.join(", ")}`);
  }
  return { harness, provider: provider ?? harness.providers[0]! };
}
