
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  calculateTotalCost,
} from "./costCalculator.js";

import type { Workload } from "../../schemas/workload.schema.js";

const supportWorkload: Workload = {
    name: "Customer Support Chat",
    taskType: "chat",
    provider: "openai",
    modelId: "gpt-6-luna",
    monthlyRequests: 100000,
    avgInputTokens: 1200,
    avgOutputTokens: 400,
    repeatedPrefixPercentage: 30,
    batchEligiblePercentage: 20,
    qualityRequirement: "standard",
    estimatedCacheHitRatePercentage: 0
};

describe("calculateTotalCost", () => {
  it("calculates input cost correctly", () => {
    const result = calculateTotalCost([supportWorkload]);

    assert.equal(result.workloads[0].inputCost, 12);
  });

  it("calculates output cost correctly", () => {
    const result = calculateTotalCost([supportWorkload]);

    assert.equal(result.workloads[0].outputCost, 20);
  });

  it("calculates the expected monthly total", () => {
    const result = calculateTotalCost([supportWorkload]);

    assert.equal(result.totalMonthlyCost, 32);
  });

  it("calculates multiple workloads and aggregates them", () => {
    const summarizationWorkload: Workload = {
      ...supportWorkload,
      name: "Document Summarization",
      provider: "anthropic",
      modelId: "claude-haiku-5-5",
      monthlyRequests: 50_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
    };

    const result = calculateTotalCost([
      supportWorkload,
      summarizationWorkload,
    ]);

    assert.equal(result.workloads.length, 2);
    assert.equal(result.workloads[1].inputCost, 5);
    assert.equal(result.workloads[1].outputCost, 12.5);
    assert.equal(result.totalMonthlyCost, 49.5);
  });

  it("handles zero output tokens", () => {
    const workload = {
      ...supportWorkload,
      avgOutputTokens: 0,
    };

    const result = calculateTotalCost([workload]);

    assert.equal(result.workloads[0].outputCost, 0);
    assert.equal(result.totalMonthlyCost, 12);
  });

  it("handles zero input tokens", () => {
    const workload = {
      ...supportWorkload,
      avgInputTokens: 0,
    };

    const result = calculateTotalCost([workload]);

    assert.equal(result.workloads[0].inputCost, 0);
    assert.equal(result.totalMonthlyCost, 20);
  });

  it("rejects an unknown model instead of guessing its price", () => {
    const workload = {
      ...supportWorkload,
      modelId: "unknown-model",
    };

    assert.throws(
      () => calculateTotalCost([workload]),
      /Pricing not found/
    );
  });

  it("does not double-count tokens or workload costs", () => {
    const result = calculateTotalCost([supportWorkload]);
    const workloadResult = result.workloads[0];

    assert.equal(result.workloads.length, 1);
    assert.equal(workloadResult.monthlyInputTokens, 120_000_000);
    assert.equal(workloadResult.monthlyOutputTokens, 40_000_000);

    assert.equal(
      result.totalMonthlyCost,
      workloadResult.inputCost + workloadResult.outputCost
    );

    assert.equal(result.totalMonthlyCost, 32);
  });

  it("matches provider and model IDs without case sensitivity", () => {
    const workload = {
      ...supportWorkload,
      provider: "OPENAI",
      modelId: "GPT-6-LUNA",
    };

    const result = calculateTotalCost([workload]);

    assert.equal(result.totalMonthlyCost, 32);
  });
});
