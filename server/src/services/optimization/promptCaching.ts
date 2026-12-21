
import type { Workload } from "../../schemas/workload.schema.js";
import {
  pricingCatalogue,
  type ModelPricing,
} from "../pricing/catalogue.js";

const TOKENS_PER_MILLION = 1_000_000;

export type PromptCachingResult = {
  workloadName: string;
  provider: string;
  modelId: string;

  monthlyInputTokens: number;
  eligiblePrefixTokens: number;
  normalInputTokens: number;
  cacheWriteTokens: number;
  cacheReadTokens: number;

  baselineInputCost: number;
  optimizedInputCost: number;
  monthlySavings: number;
  savingsPercentage: number;

  cacheHitRatePercentage: number;
  status: "estimated" | "unavailable";
  message: string;
};

export function calculatePromptCaching(
  workloads: Workload[],
  catalogue: ModelPricing[] = pricingCatalogue
): PromptCachingResult[] {
  return workloads.map((workload) => {
    const pricing = catalogue.find(
      (item) =>
        item.provider.toLowerCase() ===
          workload.provider.toLowerCase() &&
        item.modelId.toLowerCase() ===
          workload.modelId.toLowerCase()
    );

    if (!pricing) {
      throw new Error(
        `Pricing not found for ${workload.provider}/${workload.modelId}`
      );
    }

    const monthlyInputTokens =
      workload.monthlyRequests * workload.avgInputTokens;

    const eligiblePrefixTokens =
      monthlyInputTokens *
      (workload.repeatedPrefixPercentage / 100);

    const baselineInputCost =
      (monthlyInputTokens / TOKENS_PER_MILLION) *
      pricing.inputPricePerMillion;

    const cacheHitRate =
      workload.estimatedCacheHitRatePercentage / 100;

    const cacheReadTokens =
      eligiblePrefixTokens * cacheHitRate;

    const cacheWriteTokens =
      eligiblePrefixTokens - cacheReadTokens;

    const normalInputTokens =
      monthlyInputTokens - eligiblePrefixTokens;

    if (
      workload.repeatedPrefixPercentage === 0 ||
      !pricing.cachedInputPricePerMillion ||
      pricing.cacheWritePricePerMillion === undefined
    ) {
      return {
        workloadName: workload.name,
        provider: workload.provider,
        modelId: workload.modelId,
        monthlyInputTokens,
        eligiblePrefixTokens,
        normalInputTokens,
        cacheWriteTokens,
        cacheReadTokens,
        baselineInputCost,
        optimizedInputCost: baselineInputCost,
        monthlySavings: 0,
        savingsPercentage: 0,
        cacheHitRatePercentage:
          workload.estimatedCacheHitRatePercentage,
        status: "unavailable",
        message:
          workload.repeatedPrefixPercentage === 0
            ? "No repeated prompt prefixes were specified."
            : "Verified cache read and write prices are required.",
      };
    }

    const normalInputCost =
      (normalInputTokens / TOKENS_PER_MILLION) *
      pricing.inputPricePerMillion;

    const cacheWriteCost =
      (cacheWriteTokens / TOKENS_PER_MILLION) *
      pricing.cacheWritePricePerMillion;

    const cacheReadCost =
      (cacheReadTokens / TOKENS_PER_MILLION) *
      pricing.cachedInputPricePerMillion;

    const optimizedInputCost =
      normalInputCost + cacheWriteCost + cacheReadCost;

    const monthlySavings =
      baselineInputCost - optimizedInputCost;

    const savingsPercentage =
      baselineInputCost > 0
        ? (monthlySavings / baselineInputCost) * 100
        : 0;

    return {
      workloadName: workload.name,
      provider: workload.provider,
      modelId: workload.modelId,
      monthlyInputTokens,
      eligiblePrefixTokens,
      normalInputTokens,
      cacheWriteTokens,
      cacheReadTokens,
      baselineInputCost,
      optimizedInputCost,
      monthlySavings,
      savingsPercentage,
      cacheHitRatePercentage:
        workload.estimatedCacheHitRatePercentage,
      status: "estimated",
      message:
        "Estimated savings based on repeated prefix volume and assumed cache hit rate.",
    };
  });
}
