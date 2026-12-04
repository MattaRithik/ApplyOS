export interface ModelPricing {
  provider: "openai";
  model: string;
  effectiveDate: string;
  inputPerMillion: number;
  cachedInputPerMillion: number;
  outputPerMillion: number;
  sourceNote: string;
  pricingVersion: string;
}

/**
 * Standard text-token rates. Deprecated GPT-5 entries remain for historical
 * usage calculations; they are no longer accepted as parser models.
 */
export const PRICING_TABLE: Record<string, ModelPricing> = {
  "gpt-6.1-terra": {
    provider: "openai",
    model: "gpt-6.1-terra",
    effectiveDate: "2026-12-04",
    inputPerMillion: 1,
    cachedInputPerMillion: 0.05,
    outputPerMillion: 5,
    sourceNote:
      "verified against developers.openai.com/api/docs/models/gpt-6.1-terra on 2026-12-04",
    pricingVersion: "2.0.0",
  },
  "gpt-6-luna": {
    provider: "openai",
    model: "gpt-6-luna",
    effectiveDate: "2026-12-04",
    inputPerMillion: 0.1,
    cachedInputPerMillion: 0.01,
    outputPerMillion: 0.5,
    sourceNote: "verified against developers.openai.com/api/docs/models/gpt-6-luna on 2026-12-04",
    pricingVersion: "2.0.0",
  },
  "gpt-5-nano": {
    provider: "openai",
    model: "gpt-5-nano",
    effectiveDate: "2026-01-01",
    inputPerMillion: 0.05,
    cachedInputPerMillion: 0.005,
    outputPerMillion: 0.4,
    sourceNote: "verified against developers.openai.com/api/docs/models/gpt-5-nano on 2026-07-11",
    pricingVersion: "1.0.0",
  },
  "gpt-5-mini": {
    provider: "openai",
    model: "gpt-5-mini",
    effectiveDate: "2026-01-01",
    inputPerMillion: 0.25,
    cachedInputPerMillion: 0.025,
    outputPerMillion: 2.0,
    sourceNote: "verified against developers.openai.com/api/docs/models/gpt-5-mini on 2026-07-11",
    pricingVersion: "1.0.0",
  },
};

export interface CostCalculationInput {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
}

export interface CostCalculationResult {
  inputCostUsd: number;
  cachedInputCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
  pricing: ModelPricing | null;
}

/**
 * Cached tokens are a SUBSET of input tokens per OpenAI's usage semantics
 * (usage.input_tokens_details.cached_tokens) — they must never be added on
 * top of input tokens, only priced differently within them.
 */
export function calculateCost({
  model,
  inputTokens,
  outputTokens,
  cachedInputTokens = 0,
}: CostCalculationInput): CostCalculationResult {
  const baseModel = model.startsWith("gpt-5-mini-")
    ? "gpt-5-mini"
    : model.startsWith("gpt-5-nano-")
      ? "gpt-5-nano"
      : model;
  const pricing = PRICING_TABLE[baseModel] ?? null;
  if (!pricing) {
    return {
      inputCostUsd: 0,
      cachedInputCostUsd: 0,
      outputCostUsd: 0,
      totalCostUsd: 0,
      pricing: null,
    };
  }

  const cachedTokens = Math.max(0, Math.min(cachedInputTokens, inputTokens));
  const nonCachedInputTokens = inputTokens - cachedTokens;

  const inputCostUsd = (nonCachedInputTokens / 1_000_000) * pricing.inputPerMillion;
  const cachedInputCostUsd = (cachedTokens / 1_000_000) * pricing.cachedInputPerMillion;
  const outputCostUsd = (outputTokens / 1_000_000) * pricing.outputPerMillion;
  const totalCostUsd = inputCostUsd + cachedInputCostUsd + outputCostUsd;

  return { inputCostUsd, cachedInputCostUsd, outputCostUsd, totalCostUsd, pricing };
}
