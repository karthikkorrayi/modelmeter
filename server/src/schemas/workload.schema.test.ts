
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { workloadSchema } from "./workload.schema.js";

const validWorkload = {
  name: "Customer Support Chat",
  taskType: "chat",
  provider: "openai",
  modelId: "gpt-6-luna",
  monthlyRequests: 100_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 400,
  repeatedPrefixPercentage: 30,
  batchEligiblePercentage: 20,
  qualityRequirement: "standard",
};

describe("workloadSchema", () => {
  it("accepts a valid workload", () => {
    const result = workloadSchema.safeParse(validWorkload);

    assert.equal(result.success, true);
  });

  it("rejects negative monthly requests", () => {
    const result = workloadSchema.safeParse({
      ...validWorkload,
      monthlyRequests: -100,
    });

    assert.equal(result.success, false);
  });

  it("rejects percentages above 100", () => {
    const result = workloadSchema.safeParse({
      ...validWorkload,
      repeatedPrefixPercentage: 120,
    });

    assert.equal(result.success, false);
  });
});
