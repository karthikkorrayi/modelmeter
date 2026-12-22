
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  calculateMeterlineCommittedCapacity,
  METERLINE_ASSUMED_DISCOUNT_PERCENTAGE,
} from "./meterlineCommittedCapacity.js";

describe("Meterline committed capacity", () => {
  it("applies the assumed 20% discount", () => {
    const result =
      calculateMeterlineCommittedCapacity(1000);

    assert.equal(result.monthlySavings, 200);
    assert.equal(result.optimizedMonthlySpend, 800);
    assert.equal(result.assumedDiscountPercentage, 20);
  });

  it("returns zero savings for zero eligible spend", () => {
    const result =
      calculateMeterlineCommittedCapacity(0);

    assert.equal(result.monthlySavings, 0);
    assert.equal(result.optimizedMonthlySpend, 0);
    assert.equal(result.status, "no-eligible-spend");
  });

  it("handles decimal spend amounts", () => {
    const result =
      calculateMeterlineCommittedCapacity(125.5);

    assert.equal(result.monthlySavings, 25.1);
    assert.equal(result.optimizedMonthlySpend, 100.4);
  });

  it("handles large spend amounts", () => {
    const result =
      calculateMeterlineCommittedCapacity(1_000_000);

    assert.equal(result.monthlySavings, 200_000);
    assert.equal(result.optimizedMonthlySpend, 800_000);
  });

  it("identifies the discount as an assessment assumption", () => {
    const result =
      calculateMeterlineCommittedCapacity(500);

    assert.match(result.assumption, /assessment assumption/i);
    assert.match(result.assumption, /not a verified commercial offer/i);
  });

  it("uses the configured discount constant", () => {
    const result =
      calculateMeterlineCommittedCapacity(100);

    assert.equal(
      result.monthlySavings,
      100 * METERLINE_ASSUMED_DISCOUNT_PERCENTAGE / 100
    );
  });

  it("rejects negative spend", () => {
    assert.throws(
      () => calculateMeterlineCommittedCapacity(-100),
      /non-negative/
    );
  });

  it("rejects non-finite spend", () => {
    assert.throws(
      () => calculateMeterlineCommittedCapacity(Infinity),
      /finite/
    );
  });
});
