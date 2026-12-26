import type { TokenUsage } from "../core/contracts.ts";

/**
 * Standard API prices in dollars per million tokens, for requests of up to 272,000 input tokens.
 * From https://developers.openai.com/api/docs/pricing on 2026-12-26. Models not listed get no cost estimate.
 */
const PRICES: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  "gpt-6.3-astra": { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 },
  "gpt-6.2-astra": { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 },
  "gpt-6.2-sol": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "gpt-6.1-sol": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "gpt-6.1-terra": { input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25 },
  "gpt-6-astra": { input: 10, output: 50, cacheRead: 1, cacheWrite: 12.5 },
  "gpt-6-sol": { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 },
  "gpt-6-luna": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
  "gpt-5.6-sol": { input: 5, output: 30, cacheRead: 0.5, cacheWrite: 6.25 },
  "gpt-5.6-terra": { input: 2, output: 12, cacheRead: 0.2, cacheWrite: 2.5 },
  "gpt-5.6-luna": { input: 0.2, output: 1.2, cacheRead: 0.02, cacheWrite: 0.25 },
};

/** The largest request these prices cover. Longer ones cost more. */
export const PRICED_CONTEXT = 272_000;

/** Null if the model has no listed price or a token count is missing. */
export function estimateCost(model: string, tokens: TokenUsage): number | null {
  const price = Object.hasOwn(PRICES, model) ? PRICES[model]! : null;
  const { input, output, cacheRead, cacheWrite } = tokens;
  if (!price || input === null || output === null || cacheRead === null || cacheWrite === null) return null;
  return (input * price.input + output * price.output + cacheRead * price.cacheRead + cacheWrite * price.cacheWrite) / 1e6;
}
