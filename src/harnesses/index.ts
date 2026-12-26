import type { Harness } from "../core/contracts.ts";
import { ArenaError } from "../core/errors.ts";
import { ClaudeCodeHarness } from "./claude-code.ts";

const HARNESSES: Harness[] = [new ClaudeCodeHarness()];

/** Finds a harness that can run models from the provider, or says which choices exist. */
export function selectHarness(id: string, provider: string): Harness {
  const harness = HARNESSES.find((h) => h.id === id);
  if (!harness) throw new ArenaError(`Unknown harness "${id}". Available: ${HARNESSES.map((h) => h.id).join(", ")}`);
  if (!harness.providers.includes(provider)) {
    throw new ArenaError(`Harness "${id}" does not support provider "${provider}". Available: ${harness.providers.join(", ")}`);
  }
  return harness;
}
