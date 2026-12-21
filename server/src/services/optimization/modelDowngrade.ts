
import type { Workload } from "../../schemas/workload.schema.js";
import {
  pricingCatalogue,
  findModelPricing,
  qualityTierRank,
} from "../pricing/catalogue.js";
import { calculateTotalCost } from "../calculations/costCalculator.js";

export type ModelDowngradeRecommendation = {
  workloadName: string;
  taskType: Workload["taskType"];
  currentModel: string;
  recommendedModel: string;
  qualityRequirement: Workload["qualityRequirement"];
  currentQualityTier: string;
  recommendedQualityTier: string;
  currentMonthlyCost: number;
  recommendedMonthlyCost: number;
  monthlySavings: number;
  savingsPercentage: number;
  reason: string;
};

export function recommendModelDowngrades(
  workloads: Workload[]
): ModelDowngradeRecommendation[] {
  return workloads.flatMap((workload) => {
    const currentPricing = findModelPricing(
      workload.provider,
      workload.modelId
    );

    if (!currentPricing) {
      throw new Error(
        `Pricing not found for ${workload.provider}/${workload.modelId}`
      );
    }

    const requiredTier =
      qualityTierRank[workload.qualityRequirement];

    const currentTier =
      qualityTierRank[currentPricing.qualityTier];

    const currentCost = calculateTotalCost([workload])
      .totalMonthlyCost;

    const candidates = pricingCatalogue
      .filter((candidate) => {
        const candidateTier =
          qualityTierRank[candidate.qualityTier];

        return (
          candidate.provider.toLowerCase() ===
            workload.provider.toLowerCase() &&
          candidate.modelId !== currentPricing.modelId &&
          candidateTier >= requiredTier &&
          candidateTier < currentTier
        );
      })
      .map((candidate) => {
        const candidateWorkload = {
          ...workload,
          provider: candidate.provider,
          modelId: candidate.modelId,
        };

        const recommendedCost = calculateTotalCost([
          candidateWorkload,
        ]).totalMonthlyCost;

        return {
          candidate,
          recommendedCost,
          savings: currentCost - recommendedCost,
        };
      })
      .filter((item) => item.savings > 0)
      .sort((a, b) => a.recommendedCost - b.recommendedCost);

    const best = candidates[0];

    if (!best) {
      return [];
    }

    const savingsPercentage =
      currentCost > 0
        ? (best.savings / currentCost) * 100
        : 0;

    return [{
      workloadName: workload.name,
      taskType: workload.taskType,
      currentModel: currentPricing.modelId,
      recommendedModel: best.candidate.modelId,
      qualityRequirement: workload.qualityRequirement,
      currentQualityTier: currentPricing.qualityTier,
      recommendedQualityTier: best.candidate.qualityTier,
      currentMonthlyCost: currentCost,
      recommendedMonthlyCost: best.recommendedCost,
      monthlySavings: best.savings,
      savingsPercentage,
      reason:
        `The recommended model has a lower provisional quality tier ` +
        `while still meeting the ${workload.qualityRequirement} ` +
        `minimum. It is cheaper for this workload's token volume.`,
    }];
  });
}
