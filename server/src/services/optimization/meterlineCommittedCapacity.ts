export const METERLINE_ASSUMED_DISCOUNT_PERCENTAGE = 20;

export type MeterlineCommittedCapacityResult = {
  strategy: "meterline-committed-capacity";
  eligibleMonthlySpend: number;
  assumedDiscountPercentage: number;
  monthlySavings: number;
  optimizedMonthlySpend: number;
  currency: "USD";
  status: "recommended" | "no-eligible-spend";
  assumption: string;
};

export function calculateMeterlineCommittedCapacity(
  eligibleMonthlySpend: number
): MeterlineCommittedCapacityResult {
  if (
    !Number.isFinite(eligibleMonthlySpend) ||
    eligibleMonthlySpend < 0
  ) {
    throw new Error(
      "Eligible monthly spend must be a finite, non-negative number."
    );
  }

  const monthlySavings =
    eligibleMonthlySpend *
    (METERLINE_ASSUMED_DISCOUNT_PERCENTAGE / 100);

  const optimizedMonthlySpend =
    eligibleMonthlySpend - monthlySavings;

  return {
    strategy: "meterline-committed-capacity",
    eligibleMonthlySpend,
    assumedDiscountPercentage:
      METERLINE_ASSUMED_DISCOUNT_PERCENTAGE,
    monthlySavings,
    optimizedMonthlySpend,
    currency: "USD",
    status:
      eligibleMonthlySpend > 0
        ? "recommended"
        : "no-eligible-spend",
    assumption:
      "Illustrative 20% Meterline discount applied to eligible " +
      "remaining monthly spend. This is an assessment assumption, " +
      "not a verified commercial offer or guaranteed saving.",
  };
}
