import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { calculateUnifiedOptimization } from "./unifiedOptimization.js";
import type { Workload } from "../../schemas/workload.schema.js";

const workload: Workload = {
  name: "High quality summarization",
  taskType: "summarization",
  provider: "anthropic",
  modelId: "claude-sonnet-5-6",
  monthlyRequests: 100000,
  avgInputTokens: 1000,
  avgOutputTokens: 200,
  repeatedPrefixPercentage: 0,
  estimatedCacheHitRatePercentage: 80,
  batchEligiblePercentage: 0,
  qualityRequirement: "high",
};

describe("Unified optimization engine", () => {
  it("calculates a positive baseline cost", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.ok(result.baselineMonthlyCost > 0);
  });

  it("returns all four optimization stages", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.equal(result.stages.length, 4);
    assert.equal(
      result.stages[0].strategy,
      "model-selection"
    );
    assert.equal(
      result.stages[1].strategy,
      "prompt-caching"
    );
    assert.equal(
      result.stages[2].strategy,
      "batch-processing"
    );
    assert.equal(
      result.stages[3].strategy,
      "meterline-committed-capacity"
    );
  });

  it("does not combine model downgrade and routing savings", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.ok(
      ["model-downgrade", "model-routing", "none"].includes(
        result.selectedModelStrategy
      )
    );

    const modelStages = result.stages.filter(
      (stage) =>
        stage.strategy === "model-downgrade" ||
        stage.strategy === "model-routing"
    );

    assert.ok(modelStages.length <= 1);
  });

  it("never produces negative optimized cost", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.ok(result.optimizedMonthlyCost >= 0);
  });

  it("does not produce savings greater than baseline cost", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.ok(
      result.totalMonthlySavings <= result.baselineMonthlyCost
    );
  });

  it("keeps savings and final cost mathematically consistent", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.ok(
      Math.abs(
        result.baselineMonthlyCost -
        result.optimizedMonthlyCost -
        result.totalMonthlySavings
      ) < 0.000001
    );
  });

  it("returns zero savings for zero-cost workloads", () => {
    const zeroCostWorkload: Workload = {
      ...workload,
      monthlyRequests: 0,
    };

    const result =
      calculateUnifiedOptimization([zeroCostWorkload]);

    assert.equal(result.baselineMonthlyCost, 0);
    assert.equal(result.optimizedMonthlyCost, 0);
    assert.equal(result.totalMonthlySavings, 0);
    assert.equal(result.savingsPercentage, 0);
  });

  it("rejects an empty workload list", () => {
    assert.throws(
      () => calculateUnifiedOptimization([]),
      /At least one workload/
    );
  });

  it("includes assumptions in the result", () => {
    const result = calculateUnifiedOptimization([workload]);

    assert.ok(result.assumptions.length >= 4);
    assert.ok(
      result.assumptions.some((item) =>
        item.toLowerCase().includes("meterline")
      )
    );
  });
});
