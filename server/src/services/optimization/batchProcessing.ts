import type { Workload } from "../../schemas/workload.schema.js";
import {
  pricingCatalogue,
  type ModelPricing,
} from "../pricing/catalogue.js";

const TOKENS_PER_MILLION = 1000000;

export type BatchProcessingResult = {
  workloadName: string;
  provider: string;
  modelId: string;
  status: "estimated" | "unavailable";
  batchEligiblePercentage: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  eligibleInputTokens: number;
  eligibleOutputTokens: number;
  standardInputTokens: number;
  standardOutputTokens: number;
  baselineCost: number;
  optimizedCost: number;
  monthlySavings: number;
  savingsPercentage: number;
  message: string;
};

function findPricing(
  provider: string,
  modelId: string,
  catalogue: ModelPricing[]
): ModelPricing | undefined {
  return catalogue.find(
    (item) =>
      item.provider.toLowerCase() === provider.toLowerCase() &&
      item.modelId.toLowerCase() === modelId.toLowerCase()
  );
}

export function calculateBatchProcessing(
  workloads: Workload[],
  catalogue: ModelPricing[] = pricingCatalogue
): BatchProcessingResult[] {
  return workloads.map((workload) => {
    const pricing = findPricing(
      workload.provider,
      workload.modelId,
      catalogue
    );

    if (!pricing) {
      throw new Error(
        `Pricing not found for ${workload.provider}/${workload.modelId}`
      );
    }

    const monthlyInputTokens =
      workload.monthlyRequests * workload.avgInputTokens;

    const monthlyOutputTokens =
      workload.monthlyRequests * workload.avgOutputTokens;

    const eligibleRatio =
      workload.batchEligiblePercentage / 100;

    const eligibleInputTokens =
      monthlyInputTokens * eligibleRatio;

    const eligibleOutputTokens =
      monthlyOutputTokens * eligibleRatio;

    const standardInputTokens =
      monthlyInputTokens - eligibleInputTokens;

    const standardOutputTokens =
      monthlyOutputTokens - eligibleOutputTokens;

    const baselineCost =
      (monthlyInputTokens / TOKENS_PER_MILLION) *
        pricing.inputPricePerMillion +
      (monthlyOutputTokens / TOKENS_PER_MILLION) *
        pricing.outputPricePerMillion;

    const unavailable = (message: string): BatchProcessingResult => ({
      workloadName: workload.name,
      provider: workload.provider,
      modelId: workload.modelId,
      status: "unavailable",
      batchEligiblePercentage: workload.batchEligiblePercentage,
      monthlyInputTokens,
      monthlyOutputTokens,
      eligibleInputTokens,
      eligibleOutputTokens,
      standardInputTokens,
      standardOutputTokens,
      baselineCost,
      optimizedCost: baselineCost,
      monthlySavings: 0,
      savingsPercentage: 0,
      message,
    });

    if (workload.batchEligiblePercentage === 0) {
      return unavailable(
        "No requests have been marked as batch eligible."
      );
    }

    if (
      pricing.batchInputPricePerMillion === undefined ||
      pricing.batchOutputPricePerMillion === undefined
    ) {
      return unavailable(
        "Verified batch pricing is not available for this model."
      );
    }

    const optimizedCost =
      (standardInputTokens / TOKENS_PER_MILLION) *
        pricing.inputPricePerMillion +
      (eligibleInputTokens / TOKENS_PER_MILLION) *
        pricing.batchInputPricePerMillion +
      (standardOutputTokens / TOKENS_PER_MILLION) *
        pricing.outputPricePerMillion +
      (eligibleOutputTokens / TOKENS_PER_MILLION) *
        pricing.batchOutputPricePerMillion;

    const monthlySavings = baselineCost - optimizedCost;

    const savingsPercentage =
      baselineCost > 0
        ? (monthlySavings / baselineCost) * 100
        : 0;

    return {
      workloadName: workload.name,
      provider: workload.provider,
      modelId: workload.modelId,
      status: "estimated",
      batchEligiblePercentage: workload.batchEligiblePercentage,
      monthlyInputTokens,
      monthlyOutputTokens,
      eligibleInputTokens,
      eligibleOutputTokens,
      standardInputTokens,
      standardOutputTokens,
      baselineCost,
      optimizedCost,
      monthlySavings,
      savingsPercentage,
      message:
        "Estimate assumes the eligible requests can use the provider's batch API.",
    };
  });
}
