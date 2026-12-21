
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { recommendModelDowngrades } from "./modelDowngrade.js";
import type { Workload } from "../../schemas/workload.schema.js";

const workload: Workload = {
    name: "Customer support chatbot",
    taskType: "chat",
    provider: "openai",
    modelId: "gpt-6.1-terra",
    monthlyRequests: 100000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    repeatedPrefixPercentage: 0,
    batchEligiblePercentage: 0,
    qualityRequirement: "basic",
    estimatedCacheHitRatePercentage: 0
};

describe("Model downgrade recommendations", () => {
  it("recommends a cheaper model meeting the quality requirement", () => {
    const results = recommendModelDowngrades([workload]);

    assert.equal(results.length, 1);
    assert.equal(results[0].recommendedModel, "gpt-6-luna");
  });

  it("calculates positive monthly savings", () => {
    const results = recommendModelDowngrades([workload]);

    assert.ok(results[0].monthlySavings > 0);
    assert.ok(results[0].savingsPercentage > 0);
  });

  it("does not recommend a model below the quality requirement", () => {
    const highQualityWorkload = {
      ...workload,
      qualityRequirement: "high" as const,
    };

    const results = recommendModelDowngrades([
      highQualityWorkload,
    ]);

    assert.equal(results.length, 0);
  });

  it("does not recommend an upgrade as a downgrade", () => {
    const basicWorkload = {
      ...workload,
      modelId: "gpt-6-luna",
    };

    const results = recommendModelDowngrades([basicWorkload]);

    assert.equal(results.length, 0);
  });

  it("does not recommend a different provider in this version", () => {
    const results = recommendModelDowngrades([workload]);

    for (const result of results) {
      assert.equal(result.currentModel.startsWith("gpt"), true);
      assert.equal(result.recommendedModel.startsWith("gpt"), true);
    }
  });
});
