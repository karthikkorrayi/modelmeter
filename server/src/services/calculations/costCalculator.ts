
import type { Workload } from "../../schemas/workload.schema.js";
import { findModelPricing } from "../pricing/catalogue.js";

const TOKENS_PER_MILLION = 1_000_000;

export type WorkloadCostResult = {
  workloadName: string;
  provider: string;
  modelId: string;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  inputCost: number;
  outputCost: number;
  totalMonthlyCost: number;
};

export type CostCalculationResult = {
  currency: "USD";
  totalMonthlyCost: number;
  workloads: WorkloadCostResult[];
};

function calculateWorkloadCost(
  workload: Workload
): WorkloadCostResult {
  const pricing = findModelPricing(
    workload.provider,
    workload.modelId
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

  const inputCost =
    (monthlyInputTokens / TOKENS_PER_MILLION) *
    pricing.inputPricePerMillion;

  const outputCost =
    (monthlyOutputTokens / TOKENS_PER_MILLION) *
    pricing.outputPricePerMillion;

  return {
    workloadName: workload.name,
    provider: workload.provider,
    modelId: workload.modelId,
    monthlyInputTokens,
    monthlyOutputTokens,
    inputCost,
    outputCost,
    totalMonthlyCost: inputCost + outputCost,
  };
}

export function calculateTotalCost(
  workloads: Workload[]
): CostCalculationResult {
  const results = workloads.map(calculateWorkloadCost);

  const totalMonthlyCost = results.reduce(
    (total, item) => total + item.totalMonthlyCost,
    0
  );

  return {
    currency: "USD",
    totalMonthlyCost,
    workloads: results,
  };
}
