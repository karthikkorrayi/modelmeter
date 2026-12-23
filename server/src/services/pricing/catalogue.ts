import type { Workload } from "../../schemas/workload.schema.js";
export type QualityTier = "basic" | "standard" | "high";

export const qualityTierRank: Record<QualityTier, number> = {
  basic: 1,
  standard: 2,
  high: 3,
};

export type ModelPricing = {
  provider: string;
  modelId: string;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  currency: "USD";
  sourceUrl: string;
  lastVerified: string;
  qualityTier: QualityTier;
  cacheWritePricePerMillion?: number;
  batchInputPricePerMillion?: number;
  batchOutputPricePerMillion?: number;
  supportedTaskTypes?: Workload["taskType"][];
};

export const pricingCatalogue: ModelPricing[] = [
  {
    provider: "openai",
    modelId: "gpt-6-luna",
    inputPricePerMillion: 0.10,
    outputPricePerMillion: 0.50,
    cachedInputPricePerMillion: 0.01,
    cacheWritePricePerMillion: 0.125,
    batchInputPricePerMillion: 0.05,
    batchOutputPricePerMillion: 0.25,
    currency: "USD",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-22",
    qualityTier: "basic",
    supportedTaskTypes: [
      "chat",
      "classification",
      "summarization",
      "extraction",
      "rag",
    ],
  },
  {
    provider: "openai",
    modelId: "gpt-6.1-terra",
    inputPricePerMillion: 1.00,
    outputPricePerMillion: 5.00,
    cachedInputPricePerMillion: 0.05,
    cacheWritePricePerMillion: 1.25,
    batchInputPricePerMillion: 0.50,
    batchOutputPricePerMillion: 2.50,
    currency: "USD",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-22",
    qualityTier: "standard",
    supportedTaskTypes: [
      "chat",
      "summarization",
      "extraction",
      "agentic",
    ],
  },
  {
    provider: "anthropic",
    modelId: "claude-sonnet-5-6",
    inputPricePerMillion: 2.00,
    outputPricePerMillion: 10.00,
    cachedInputPricePerMillion: 0.10,
    cacheWritePricePerMillion: 2.50,
    batchInputPricePerMillion: 1.00,
    batchOutputPricePerMillion: 5.00,
    currency: "USD",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-22",
    qualityTier: "high",
    supportedTaskTypes: [
      "chat",
      "summarization",
      "extraction",
      "coding",
      "rag",
      "agentic",
    ],
  },
  {
    provider: "anthropic",
    modelId: "claude-haiku-5-5",
    inputPricePerMillion: 0.10,
    outputPricePerMillion: 0.50,
    cachedInputPricePerMillion: 0.01,
    cacheWritePricePerMillion: 0.125,
    batchInputPricePerMillion: 0.05,
    batchOutputPricePerMillion: 0.25,
    currency: "USD",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-22",
    qualityTier: "basic",
    supportedTaskTypes: [
      "chat",
      "classification",
      "summarization",
      "extraction",
    ],
  },
];

export function findModelPricing(
  provider: string,
  modelId: string
): ModelPricing | undefined {
  return pricingCatalogue.find(
    (item) =>
      item.provider.toLowerCase() === provider.toLowerCase() &&
      item.modelId.toLowerCase() === modelId.toLowerCase()
  );
}
