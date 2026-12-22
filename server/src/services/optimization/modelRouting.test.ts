import { describe, it } from "node:test";
import assert from "node:assert/strict";

import type { Workload } from "../../schemas/workload.schema.js";
import type { ModelPricing } from "../pricing/catalogue.js";
import { recommendModelRoutes } from "./modelRouting.js";

const workload: Workload = {
  name: "Content summarization",
  taskType: "summarization",
  provider: "provider-a",
  modelId: "premium-model",
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  repeatedPrefixPercentage: 0,
  estimatedCacheHitRatePercentage: 80,
  batchEligiblePercentage: 0,
  qualityRequirement: "standard",
};

const testCatalogue: ModelPricing[] = [
  {
    provider: "provider-a",
    modelId: "premium-model",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    currency: "USD",
    sourceUrl: "https://example.com/premium",
    lastVerified: "2026-12-23",
    qualityTier: "high",
    supportedTaskTypes: ["summarization"],
  },
  {
    provider: "provider-b",
    modelId: "standard-model",
    inputPricePerMillion: 1,
    outputPricePerMillion: 5,
    currency: "USD",
    sourceUrl: "https://example.com/standard",
    lastVerified: "2026-12-23",
    qualityTier: "standard",
    supportedTaskTypes: ["summarization"],
  },
  {
    provider: "provider-c",
    modelId: "basic-model",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    currency: "USD",
    sourceUrl: "https://example.com/basic",
    lastVerified: "2026-12-23",
    qualityTier: "basic",
    supportedTaskTypes: ["summarization"],
  },
];

describe("Model routing optimization", () => {
  it("recommends a cheaper cross-provider model", () => {
    const [result] = recommendModelRoutes(
      [workload],
      testCatalogue
    );

    assert.equal(result.status, "recommended");
    assert.equal(result.recommendedProvider, "provider-b");
    assert.equal(result.recommendedModel, "standard-model");
  });

  it("calculates current and recommended costs correctly", () => {
    const [result] = recommendModelRoutes(
      [workload],
      testCatalogue
    );

    assert.equal(result.currentMonthlyCost, 400);
    assert.equal(result.recommendedMonthlyCost, 200);
    assert.equal(result.monthlySavings, 200);
    assert.equal(result.savingsPercentage, 50);
  });

  it("does not recommend a model below the quality requirement", () => {
    const [result] = recommendModelRoutes(
      [{ ...workload, qualityRequirement: "high" }],
      testCatalogue
    );

    assert.equal(result.status, "no-cheaper-route");
    assert.equal(result.recommendedModel, null);
  });

  it("does not recommend a model that does not support the task", () => {
    const catalogue = testCatalogue.map((item) => ({
      ...item,
      supportedTaskTypes:
        item.modelId === "standard-model"
          ? ["coding" as const]
          : item.supportedTaskTypes,
    }));

    const [result] = recommendModelRoutes(
      [workload],
      catalogue
    );

    assert.equal(result.status, "no-cheaper-route");
  });

  it("does not recommend a more expensive or equally priced model", () => {
    const catalogue = [
      testCatalogue[0],
      {
        ...testCatalogue[1],
        inputPricePerMillion: 2,
        outputPricePerMillion: 10,
      },
    ];

    const [result] = recommendModelRoutes(
      [workload],
      catalogue
    );

    assert.equal(result.status, "no-cheaper-route");
    assert.equal(result.monthlySavings, 0);
  });

  it("selects the cheapest eligible cross-provider model", () => {
    const catalogue = [
      ...testCatalogue,
      {
        provider: "provider-d",
        modelId: "cheapest-model",
        inputPricePerMillion: 0.5,
        outputPricePerMillion: 2,
        currency: "USD" as const,
        sourceUrl: "https://example.com/cheapest",
        lastVerified: "2026-12-23",
        qualityTier: "standard" as const,
        supportedTaskTypes: ["summarization" as const],
      },
    ];

    const [result] = recommendModelRoutes(
      [workload],
      catalogue
    );

    assert.equal(result.recommendedModel, "cheapest-model");
    assert.equal(result.recommendedProvider, "provider-d");
  });

  it("returns a separate result for every workload", () => {
    const secondWorkload = {
      ...workload,
      name: "Another summarization workload",
    };

    const results = recommendModelRoutes(
      [workload, secondWorkload],
      testCatalogue
    );

    assert.equal(results.length, 2);
  });
});
