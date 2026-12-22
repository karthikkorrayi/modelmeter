import type { Workload } from "../../schemas/workload.schema.js";
import {
  pricingCatalogue,
  qualityTierRank,
  type ModelPricing,
} from "../pricing/catalogue.js";

const TOKENS_PER_MILLION = 1_000_000;

export type ModelRoutingResult = {
  workloadName: string;
  taskType: Workload["taskType"];
  currentProvider: string;
  currentModel: string;
  currentMonthlyCost: number;
  qualityRequirement: Workload["qualityRequirement"];
  status: "recommended" | "no-cheaper-route";
  recommendedProvider: string | null;
  recommendedModel: string | null;
  recommendedQualityTier: string | null;
  recommendedMonthlyCost: number | null;
  monthlySavings: number;
  savingsPercentage: number;
  reason: string;
};

function calculateCost(
  workload: Workload,
  pricing: ModelPricing
): number {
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

  return inputCost + outputCost;
}

export function recommendModelRoutes(
  workloads: Workload[],
  catalogue: ModelPricing[] = pricingCatalogue
): ModelRoutingResult[] {
  return workloads.map((workload) => {
    const currentPricing = catalogue.find(
    (item) =>
        item.provider.toLowerCase() === workload.provider.toLowerCase() &&
        item.modelId.toLowerCase() === workload.modelId.toLowerCase()
    );

    if (!currentPricing) {
      throw new Error(
        `Pricing not found for ${workload.provider}/${workload.modelId}`
      );
    }

    const currentMonthlyCost = calculateCost(
      workload,
      currentPricing
    );

    const requiredTier =
      qualityTierRank[workload.qualityRequirement];

    const candidates = catalogue
      .filter((candidate) => {
        const candidateTier =
          qualityTierRank[candidate.qualityTier];

        return (
          candidate.provider.toLowerCase() !==
            workload.provider.toLowerCase() &&
          candidate.supportedTaskTypes?.includes(
            workload.taskType
          ) === true &&
          candidateTier >= requiredTier
        );
      })
      .map((candidate) => ({
        candidate,
        monthlyCost: calculateCost(workload, candidate),
      }))
      .filter(
        (item) => item.monthlyCost < currentMonthlyCost
      )
      .sort((a, b) => {
        if (a.monthlyCost !== b.monthlyCost) {
          return a.monthlyCost - b.monthlyCost;
        }

        const tierDifference =
          qualityTierRank[b.candidate.qualityTier] -
          qualityTierRank[a.candidate.qualityTier];

        if (tierDifference !== 0) {
          return tierDifference;
        }

        return a.candidate.modelId.localeCompare(
          b.candidate.modelId
        );
      });

    const best = candidates[0];

    if (!best) {
      return {
        workloadName: workload.name,
        taskType: workload.taskType,
        currentProvider: currentPricing.provider,
        currentModel: currentPricing.modelId,
        currentMonthlyCost,
        qualityRequirement: workload.qualityRequirement,
        status: "no-cheaper-route",
        recommendedProvider: null,
        recommendedModel: null,
        recommendedQualityTier: null,
        recommendedMonthlyCost: null,
        monthlySavings: 0,
        savingsPercentage: 0,
        reason:
          "No cheaper cross-provider model was found that " +
          "matches the task type and minimum quality tier.",
      };
    }

    const monthlySavings =
      currentMonthlyCost - best.monthlyCost;

    const savingsPercentage =
      currentMonthlyCost > 0
        ? (monthlySavings / currentMonthlyCost) * 100
        : 0;

    return {
      workloadName: workload.name,
      taskType: workload.taskType,
      currentProvider: currentPricing.provider,
      currentModel: currentPricing.modelId,
      currentMonthlyCost,
      qualityRequirement: workload.qualityRequirement,
      status: "recommended",
      recommendedProvider: best.candidate.provider,
      recommendedModel: best.candidate.modelId,
      recommendedQualityTier: best.candidate.qualityTier,
      recommendedMonthlyCost: best.monthlyCost,
      monthlySavings,
      savingsPercentage,
      reason:
        `The recommended model supports ${workload.taskType}, ` +
        `meets the ${workload.qualityRequirement} minimum quality ` +
        `tier, and has a lower estimated monthly cost.`,
    };
  });
}
