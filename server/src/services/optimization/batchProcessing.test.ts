import { describe, it } from "node:test";
import assert from "node:assert/strict";

import type { Workload } from "../../schemas/workload.schema.js";
import type { ModelPricing } from "../pricing/catalogue.js";
import { calculateBatchProcessing } from "./batchProcessing.js";

const workload: Workload = {
  name: "Bulk classification",
  taskType: "classification",
  provider: "test-provider",
  modelId: "test-model",
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 200,
  repeatedPrefixPercentage: 0,
  estimatedCacheHitRatePercentage: 80,
  batchEligiblePercentage: 40,
  qualityRequirement: "standard",
};

const testPricing: ModelPricing[] = [
  {
    provider: "test-provider",
    modelId: "test-model",
    inputPricePerMillion: 1,
    outputPricePerMillion: 5,
    batchInputPricePerMillion: 0.5,
    batchOutputPricePerMillion: 2.5,
    currency: "USD",
    sourceUrl: "https://example.com/test-pricing",
    lastVerified: "2026-12-22",
    qualityTier: "standard",
  },
];

describe("Batch processing optimization", () => {
  it("allocates eligible input and output tokens correctly", () => {
    const [result] = calculateBatchProcessing(
      [workload],
      testPricing
    );

    assert.equal(result.eligibleInputTokens, 40_000_000);
    assert.equal(result.eligibleOutputTokens, 8_000_000);
    assert.equal(result.standardInputTokens, 60_000_000);
    assert.equal(result.standardOutputTokens, 12_000_000);
  });

  it("calculates the baseline cost correctly", () => {
    const [result] = calculateBatchProcessing(
      [workload],
      testPricing
    );

    assert.equal(result.baselineCost, 200);
  });

  it("calculates optimized cost using batch rates only for eligible tokens", () => {
    const [result] = calculateBatchProcessing(
      [workload],
      testPricing
    );

    // Standard portion: $60 input + $60 output.
    // Batch portion: $20 input + $20 output.
    assert.equal(result.optimizedCost, 160);
  });

  it("does not discount the non-eligible portion a second time", () => {
    const [result] = calculateBatchProcessing(
      [workload],
      testPricing
    );

    assert.equal(result.monthlySavings, 40);
    assert.equal(result.savingsPercentage, 20);
  });

  it("returns unavailable when no requests are batch eligible", () => {
    const [result] = calculateBatchProcessing(
      [{ ...workload, batchEligiblePercentage: 0 }],
      testPricing
    );

    assert.equal(result.status, "unavailable");
    assert.equal(result.monthlySavings, 0);
    assert.equal(result.optimizedCost, result.baselineCost);
  });

  it("returns unavailable when batch pricing is missing", () => {
    const pricingWithoutBatchRates: ModelPricing[] = [
      {
        ...testPricing[0],
        batchInputPricePerMillion: undefined,
        batchOutputPricePerMillion: undefined,
      },
    ];

    const [result] = calculateBatchProcessing(
      [workload],
      pricingWithoutBatchRates
    );

    assert.equal(result.status, "unavailable");
    assert.equal(result.monthlySavings, 0);
  });

  it("supports a workload that is 100% batch eligible", () => {
    const [result] = calculateBatchProcessing(
      [{ ...workload, batchEligiblePercentage: 100 }],
      testPricing
    );

    assert.equal(result.eligibleInputTokens, 100_000_000);
    assert.equal(result.eligibleOutputTokens, 20_000_000);
    assert.equal(result.standardInputTokens, 0);
    assert.equal(result.standardOutputTokens, 0);
    assert.equal(result.optimizedCost, 100);
  });
});
