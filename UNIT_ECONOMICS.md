# ModelMeter — Unit Economics

## 1. Purpose

This document establishes an initial framework for evaluating the potential commercial sustainability of ModelMeter.

It describes possible revenue streams, operating expenses, unit economics, and break-even considerations.

ModelMeter is currently an early-stage product. The figures and pricing examples in this document are hypothetical planning assumptions, not actual financial results.

## 2. Potential Revenue Model

A freemium SaaS model could be explored after validating customer demand.

| Plan | Potential offering |
|---|---|
| Free | Basic workload cost estimation and optimization exploration. |
| Pro | Saved workloads, historical comparisons, and advanced reports. |
| Team | Shared workspaces and team-level reporting. |
| Enterprise | Custom integrations, reporting, and support. |

These plans are proposals. Subscription billing, authentication, saved reports, and team workspaces are not currently implemented.

## 3. Potential Pricing Hypothesis

The following prices are illustrative starting points for customer research.

| Plan | Illustrative monthly price |
|---|---:|
| Free | ₹0 |
| Pro | ₹999 |
| Team | ₹2,999 |
| Enterprise | Custom pricing |

Actual pricing should be determined through customer interviews, competitor research, willingness-to-pay testing, and operating-cost analysis.

## 4. Operating Cost Categories

Potential recurring expenses include:

| Cost category | Description |
|---|---|
| Frontend hosting | Hosting and bandwidth for the web application. |
| Backend hosting | API hosting and compute resources. |
| Database | Persistent storage for workloads and reports, if introduced. |
| Monitoring | Error tracking, logging, and uptime monitoring. |
| Domain and email | Domain registration and business email services. |
| Payment processing | Transaction fees if subscriptions are introduced. |
| Support | Time spent onboarding and assisting customers. |
| Maintenance | Engineering time, dependency updates, and infrastructure maintenance. |

The current application uses Vercel for frontend hosting and Render for backend hosting. Actual recurring charges should be recorded from the relevant provider accounts rather than estimated here.

## 5. Illustrative Unit Economics

For a subscription product:

**Monthly contribution per customer**

Monthly subscription revenue minus variable monthly costs attributable to that customer.

**Gross margin**

\[
\text{Gross Margin} =
\frac{\text{Revenue} - \text{Cost of Service}}{\text{Revenue}}
\times 100
\]

**Customer acquisition cost (CAC)**

\[
\text{CAC} =
\frac{\text{Sales and Marketing Spend}}{\text{New Paying Customers}}
\]

**Monthly recurring revenue (MRR)**

\[
\text{MRR} =
\sum \text{Active Monthly Subscription Revenue}
\]

**Customer lifetime value (LTV)**

A simplified estimate:

\[
\text{LTV} =
\frac{\text{Monthly Revenue per Customer} \times \text{Gross Margin}}
{\text{Monthly Customer Churn Rate}}
\]

This simplified LTV formula assumes stable revenue, margin, and churn. It should not be treated as a reliable forecast without actual customer data.

## 6. Illustrative Scenario

Assume a hypothetical early-stage subscription business:

- 20 paying customers.
- Average monthly revenue per customer: ₹999.
- Variable service cost per customer: ₹100.
- Fixed monthly operating costs: ₹10,000.

Illustrative calculation:

| Metric | Result |
|---|---:|
| Monthly revenue | ₹19,980 |
| Variable service costs | ₹2,000 |
| Contribution before fixed costs | ₹17,980 |
| Fixed monthly costs | ₹10,000 |
| Operating surplus before other expenses and taxes | ₹7,980 |
| Gross margin | Approximately 90% |

These figures are purely illustrative. They do not represent ModelMeter's current customers, revenue, hosting charges, or profitability.

## 7. Break-Even Analysis

Using the hypothetical assumptions above:

- Monthly fixed costs: ₹10,000.
- Monthly revenue per paying customer: ₹999.
- Variable service cost per customer: ₹100.
- Contribution per customer: ₹899.

\[
\text{Break-even Customers} =
\frac{\text{Fixed Monthly Costs}}
{\text{Revenue per Customer} - \text{Variable Cost per Customer}}
\]

\[
= \frac{10,000}{899} \approx 12
\]

Under these assumptions, approximately 12 paying customers would be required to cover the assumed fixed and variable costs.

This excludes taxes, founder compensation, one-time expenses, and other costs not included in the example.

## 8. Financial Metrics to Track

Once monetization is introduced, track:

- Monthly recurring revenue.
- New paying customers.
- Average revenue per paying customer.
- Customer acquisition cost.
- Gross margin.
- Monthly customer churn.
- Customer lifetime value.
- Hosting and infrastructure costs.
- Support and maintenance costs.
- Monthly operating profit or loss.

## 9. Financial Validation Priorities

Before introducing paid subscriptions:

1. Record actual hosting and infrastructure expenses.
2. Understand the variable cost of serving each customer.
3. Validate willingness to pay through customer conversations.
4. Test whether users need recurring access or occasional reports.
5. Estimate customer acquisition effort and cost.
6. Establish a pricing model that supports sustainable maintenance.

## 10. Current Financial Status

The following are not yet established:

- Paying customer count.
- Subscription revenue.
- Monthly recurring revenue.
- Customer acquisition cost.
- Customer churn.
- Customer lifetime value.
- Actual gross margin.
- Break-even point based on actual expenses.

No actual revenue, profitability, or customer traction is claimed.

---

**Status:** Illustrative unit economics framework. All example prices and financial calculations are assumptions for planning and validation, not reported business results.
