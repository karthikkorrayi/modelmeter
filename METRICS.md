# ModelMeter — Product and Business Metrics

## 1. Purpose

This document defines the metrics that could be used to evaluate ModelMeter's product quality, usage, reliability, and commercial potential.

The current application is an early-stage prototype. The metrics and targets below are proposed measurement guidelines, not actual performance results.

## 2. Product Usage Metrics

| Metric | Definition |
|---|---|
| Visitors | Number of people visiting the application. |
| Workload submissions | Number of workload calculation requests submitted. |
| Successful calculations | Number of workload calculations completed successfully. |
| Optimization requests | Number of optimization requests submitted. |
| Optimization completion rate | Successful optimization requests divided by total optimization requests. |
| Repeat usage | Users returning to use the application. |

These metrics require appropriate analytics or application instrumentation. They are not currently established as measured production metrics.

## 3. Product Quality Metrics

| Metric | Purpose |
|---|---|
| Calculation accuracy | Verify calculations against independently checked examples. |
| Validation failure rate | Identify invalid or unsupported workload submissions. |
| API error rate | Monitor failed API requests. |
| Frontend error rate | Identify application errors experienced by users. |
| Response time | Measure API responsiveness. |
| Test pass rate | Track automated test execution results. |

Calculation accuracy should be checked against provider pricing references and independently calculated expected results.

## 4. Reliability Metrics

Potential operational metrics:

- API availability.
- Backend response time.
- Frontend availability.
- Failed request count.
- Deployment failure count.
- Mean time to recovery.
- Dependency and security update status.

Monitoring should be introduced before making formal availability or reliability commitments.

## 5. Customer Discovery Metrics

| Metric | Definition |
|---|---|
| Qualified conversations | Conversations with people who have relevant LLM cost-management needs. |
| Problem confirmation | Participants independently describe the problem ModelMeter addresses. |
| Demo completion | Participants who complete a product demonstration. |
| Pilot interest | Participants willing to test the application. |
| Willingness to pay | Participants expressing credible interest in a paid solution. |
| Feature requests | Repeated requests from relevant potential customers. |

Customer feedback should be recorded in `CUSTOMER_CONVERSATIONS.md`.

## 6. Business Metrics

Once a paid offering exists, consider tracking:

- Monthly recurring revenue (MRR).
- Number of paying customers.
- Average revenue per customer.
- Customer acquisition cost (CAC).
- Gross margin.
- Customer churn.
- Customer lifetime value (LTV).
- Monthly infrastructure expenditure.
- Support and maintenance costs.

These metrics are not currently established because a paid subscription model has not been implemented.

## 7. Suggested Early Validation Targets

The following are proposed initial goals for a small product-validation exercise.

| Metric | Initial target |
|---|---:|
| Qualified customer conversations | 10 |
| Product demonstrations | 5 |
| External users completing a workload calculation | 5 |
| Users providing actionable feedback | 3 |
| Repeated problem themes identified | 2 or more |

These targets are intended to guide early validation. They are not completed milestones or reported results.

## 8. Engineering Baseline

The following engineering verification results were recorded on 24 December 2026:

| Check | Recorded result |
|---|---|
| Backend automated tests | 54 passed |
| Failed backend tests | 0 |
| Frontend lint | Passed |
| Frontend build | Passed |
| Backend build | Passed |
| GitHub Actions CI | Successful |

These are development verification results, not production usage or customer satisfaction metrics.

## 9. Measurement Roadmap

### Stage 1 — Establish a baseline

- Record application usage.
- Monitor API errors and response times.
- Track deployment health.
- Maintain automated test execution.

### Stage 2 — Understand user behavior

- Measure completed workload calculations.
- Identify common optimization workflows.
- Collect usability feedback.
- Track repeat usage.

### Stage 3 — Validate commercial demand

- Record qualified customer conversations.
- Measure pilot interest.
- Test willingness to pay.
- Evaluate potential subscription plans.

### Stage 4 — Evaluate sustainability

- Track actual hosting expenses.
- Calculate revenue and gross margin if monetization begins.
- Measure customer acquisition cost.
- Review retention and churn.

## 10. Reporting Principles

- Distinguish actual measurements from proposed targets.
- Record the date and measurement period for every reported metric.
- Avoid claiming customer adoption without evidence.
- Avoid presenting estimated savings as realized savings.
- Use consistent definitions when comparing reporting periods.
- Do not collect personal information unnecessarily.

---

**Status:** Initial measurement framework. Product analytics, customer metrics, and commercial metrics require implementation or real-world data collection.
