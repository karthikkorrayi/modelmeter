import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculatePromptCaching,
} from "./promptCaching.js";
import type { Workload } from "../../schemas/workload.schema.js";
import type { ModelPricing } from "../pricing/catalogue.js";

const workload: Workload = {
  name: "Support chatbot",
  taskType: "chat",
  provider: "openai",
  modelId: "test-model",
  monthlyRequests: 100000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  repeatedPrefixPercentage: 40,
  estimatedCacheHitRatePercentage: 80,
  batchEligiblePercentage: 0,
  qualityRequirement: "basic",
};

const testCatalogue: ModelPricing[] = [{
  provider: "openai",
  modelId: "test-model",
  inputPricePerMillion: 1,
  outputPricePerMillion: 5,
  cachedInputPricePerMillion: 0.1,
  cacheWritePricePerMillion: 1.25,
  currency: "USD",
  sourceUrl: "https://example.com/test-pricing",
  lastVerified: "2026-12-22",
  qualityTier: "basic",
}];

describe("Prompt caching optimization", () => {
  it("calculates eligible repeated prefix tokens", () => {
    const result = calculatePromptCaching(
      [workload], testCatalogue
    )[0];

    assert.equal(result.eligiblePrefixTokens, 40_000_000);
  });

  it("splits eligible tokens into cache reads and writes", () => {
    const result = calculatePromptCaching(
      [workload], testCatalogue
    )[0];

    assert.equal(result.cacheReadTokens, 32_000_000);
    assert.equal(result.cacheWriteTokens, 8_000_000);
  });

  it("calculates normal input tokens correctly", () => {
    const result = calculatePromptCaching(
      [workload], testCatalogue
    )[0];

    assert.equal(result.normalInputTokens, 60_000_000);
  });

  it("calculates optimized input cost correctly", () => {
    const result = calculatePromptCaching(
      [workload], testCatalogue
    )[0];

    assert.equal(result.baselineInputCost, 100);
    assert.equal(result.optimizedInputCost, 73.2);
    assert.ok(Math.abs(result.monthlySavings - 26.8) < 1e-9);
  });

  it("returns unavailable when cache write pricing is missing", () => {
    const catalogueWithoutWritePrice = [{
      ...testCatalogue[0],
      cacheWritePricePerMillion: undefined,
    }];

    const result = calculatePromptCaching(
      [workload], catalogueWithoutWritePrice
    )[0];

    assert.equal(result.status, "unavailable");
    assert.equal(result.monthlySavings, 0);
  });

  it("returns no savings when repeated prefix percentage is zero", () => {
    const result = calculatePromptCaching(
      [{
        ...workload,
        repeatedPrefixPercentage: 0,
      }],
      testCatalogue
    )[0];

    assert.equal(result.monthlySavings, 0);
    assert.equal(result.status, "unavailable");
  });
});
