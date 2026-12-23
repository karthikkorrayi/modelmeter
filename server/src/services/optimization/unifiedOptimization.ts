import type { Workload } from "../../schemas/workload.schema.js";
import { calculateTotalCost } from "../calculations/costCalculator.js";
import { recommendModelDowngrades } from "./modelDowngrade.js";
import { calculatePromptCaching } from "./promptCaching.js";
import { calculateBatchProcessing } from "./batchProcessing.js";
import { recommendModelRoutes } from "./modelRouting.js";
import { calculateMeterlineCommittedCapacity } from "./meterlineCommittedCapacity.js";

export type OptimizationStage = {
  strategy: string;
  savings: number;
  remainingCost: number;
  description: string;
};

export type UnifiedOptimizationResult = {
  currency: "USD";
  baselineMonthlyCost: number;
  optimizedMonthlyCost: number;
  totalMonthlySavings: number;
  savingsPercentage: number;
  selectedModelStrategy: "model-downgrade" | "model-routing" | "none";
  stages: OptimizationStage[];
  assumptions: string[];
};

function applySavings(
  remainingCost: number,
  baselineCost: number,
  standaloneSavings: number
): number {
  if (baselineCost <= 0 || remainingCost <= 0) {
    return 0;
  }

  const savingsRatio = Math.max(
    0,
    Math.min(1, standaloneSavings / baselineCost)
  );

  return Math.min(remainingCost, remainingCost * savingsRatio);
}

export function calculateUnifiedOptimization(
  workloads: Workload[]
): UnifiedOptimizationResult {
  if (workloads.length === 0) {
    throw new Error("At least one workload is required.");
  }

  const baselineMonthlyCost =
    calculateTotalCost(workloads).totalMonthlyCost;

  let remainingCost = baselineMonthlyCost;
  const stages: OptimizationStage[] = [];

  const addStage = (
    strategy: string,
    savings: number,
    description: string
  ) => {
    const safeSavings = Math.min(
      remainingCost,
      Math.max(0, savings)
    );

    remainingCost -= safeSavings;

    stages.push({
      strategy,
      savings: safeSavings,
      remainingCost,
      description,
    });
  };

  // Model downgrade and routing are alternatives.
  const downgradeSavings = recommendModelDowngrades(workloads)
    .reduce((sum, item) => sum + item.monthlySavings, 0);

  const routingSavings = recommendModelRoutes(workloads)
    .reduce((sum, item) => sum + item.monthlySavings, 0);

  let selectedModelStrategy: "model-downgrade" | "model-routing" | "none" =
    "none";

  const selectedModelSavings = Math.max(
    downgradeSavings,
    routingSavings
  );

  if (selectedModelSavings > 0) {
    selectedModelStrategy =
      downgradeSavings >= routingSavings
        ? "model-downgrade"
        : "model-routing";
  }

  addStage(
    selectedModelStrategy === "none"
      ? "model-selection"
      : selectedModelStrategy,
    selectedModelSavings > 0
      ? applySavings(
          remainingCost,
          baselineMonthlyCost,
          selectedModelSavings
        )
      : 0,
    selectedModelStrategy === "none"
      ? "No cheaper eligible model downgrade or route was found."
      : "Selected the better of model downgrade and cross-provider routing. They are not combined."
  );

  // Apply prompt caching to the remaining cost.
  const cachingSavings = calculatePromptCaching(workloads)
    .reduce((sum, item) => sum + item.monthlySavings, 0);

  addStage(
    "prompt-caching",
    applySavings(
      remainingCost,
      baselineMonthlyCost,
      cachingSavings
    ),
    "Sequential estimate based on repeated-prefix cache assumptions."
  );

  // Apply batch processing after caching.
  const batchSavings = calculateBatchProcessing(workloads)
    .reduce((sum, item) => sum + item.monthlySavings, 0);

  addStage(
    "batch-processing",
    applySavings(
      remainingCost,
      baselineMonthlyCost,
      batchSavings
    ),
    "Sequential estimate based on batch-eligible request volume."
  );

  // Apply Meterline last to the remaining eligible spend.
  const meterline = calculateMeterlineCommittedCapacity(
    remainingCost
  );

  addStage(
    "meterline-committed-capacity",
    meterline.monthlySavings,
    meterline.assumption
  );

  const totalMonthlySavings =
    baselineMonthlyCost - remainingCost;

  const savingsPercentage =
    baselineMonthlyCost > 0
      ? (totalMonthlySavings / baselineMonthlyCost) * 100
      : 0;

  return {
    currency: "USD",
    baselineMonthlyCost,
    optimizedMonthlyCost: remainingCost,
    totalMonthlySavings,
    savingsPercentage,
    selectedModelStrategy,
    stages,
    assumptions: [
      "Model downgrade and model routing are alternatives; only the higher estimated saving is selected.",
      "Caching and batch savings are applied sequentially to avoid adding overlapping standalone savings.",
      "Sequential strategy estimates are approximations, not a simulation of actual provider billing.",
      "Meterline uses the illustrative 20% assessment assumption, not a verified commercial offer.",
      "Results depend on the pricing catalogue and workload assumptions.",
    ],
  };
}
