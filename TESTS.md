# ModelMeter Test Documentation

## Test command

Run from the repository root:

```bash
npm --prefix server test
```

The backend uses Node.js test runner through `tsx --test`.

## Verified test result

Last verified: 2026-12-24

| Metric | Result |
|---|---:|
| Test files | 8 |
| Test suites | 8 |
| Tests passed | 54 |
| Tests failed | 0 |
| Skipped | 0 |

## Coverage by area

| Test file | Coverage |
|---|---|
| `schemas/workload.schema.test.ts` | Valid workload and invalid input validation |
| `services/calculations/costCalculator.test.ts` | Input/output cost, aggregation, unknown models, no double-counting |
| `services/optimization/modelDowngrade.test.ts` | Cheaper model selection and quality constraints |
| `services/optimization/promptCaching.test.ts` | Repeated-prefix eligibility and cache pricing |
| `services/optimization/batchProcessing.test.ts` | Eligible volume and batch pricing |
| `services/optimization/modelRouting.test.ts` | Cross-provider recommendations and task/quality constraints |
| `services/optimization/meterlineCommittedCapacity.test.ts` | Assumed discount and invalid spend handling |
| `services/optimization/unifiedOptimization.test.ts` | Sequential optimization, savings consistency and non-negative costs |

## Additional verified checks

On 2026-12-24:
- `npm --prefix client run build` passed.
- `npm --prefix server run build` passed.
- `git diff --check` passed.

These are build and repository checks, not additional automated test cases.

## Important test limitations

The current automated suite primarily tests backend schemas and deterministic calculation/optimization services.

It does not establish:
- Browser end-to-end coverage.
- Load or stress-test performance.
- Live third-party provider billing accuracy.
- User acceptance or customer satisfaction.
- Production uptime guarantees.

Test results should be rerun after code changes.
