# ModelMeter Pricing Sources

## 1. Purpose

This document records the provider pricing references and assumptions used by the ModelMeter pricing catalogue.

All catalogue prices are expressed in USD per million tokens.

## 2. Supported Models and Baseline Prices

The following table represents the configured baseline input and output rates.

| Provider | Model | Input ($/MTok) | Output ($/MTok) |
|---|---|---:|---:|
| OpenAI | gpt-6-luna | 0.10 | 0.50 |
| OpenAI | gpt-6.1-terra | 1.00 | 5.00 |
| Anthropic | claude-sonnet-5-6 | 2.00 | 10.00 |
| Anthropic | claude-haiku-5-5 | 0.10 | 0.50 |

## 3. Official Provider References

### OpenAI

- [GPT-6 Luna model and pricing](https://developers.openai.com/api/docs/models/gpt-6-luna)
- [GPT-6.1 Terra model and pricing](https://developers.openai.com/api/docs/models/gpt-6.1-terra)
- [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)

### Anthropic

- [Claude Sonnet 5.6 model and pricing](https://platform.claude.com/docs/en/models/sonnet-5-6/overview)
- [Claude Haiku 5.5 model and pricing](https://platform.claude.com/docs/en/models/haiku-5-5/overview)
- [Anthropic API pricing](https://platform.claude.com/docs/en/about-claude/pricing)

## 4. Catalogue Metadata

Each model entry in:

`server/src/services/pricing/catalogue.ts`

contains:

- Provider name.
- Model ID.
- Input and output prices.
- Optional cached-input price.
- Optional cache-write price.
- Optional batch input and output prices.
- Currency.
- Provider pricing source URL.
- Last verification date.
- Internal quality tier.
- Supported task types.

The current catalogue records `2026-12-22` as its last verification date.

These fields are manually maintained metadata. The application does not automatically synchronize prices with provider APIs.

## 5. Pricing Methodology

- Baseline input and output costs are calculated separately.
- Prices are expressed in USD per million tokens.
- Caching and batch processing use separate configured price assumptions.
- Unknown provider/model combinations are rejected.
- The catalogue is a limited selection of models, not a complete provider catalogue.

## 6. Important Pricing Limitations

Provider pricing can depend on:

- Input context length.
- Processing tier.
- Cache duration and cache operation.
- Batch eligibility.
- Regional processing.
- Model-specific pricing conditions.

The current application uses simplified pricing fields and does not represent every provider pricing condition.

For example, Claude Haiku 5.5 has baseline input/output rates of $0.10/$0.50 per million tokens for prompts up to 100,000 input tokens. For prompts above 100,000 input tokens, the published rates increase to $0.50/$2.50 per million tokens. The current catalogue does not implement this context-length pricing threshold, so its baseline estimate can understate costs for larger prompts.

The catalogue does not dynamically retrieve current prices or account for every possible surcharge, discount, tax, or commercial agreement.

## 7. Verification and Maintenance

Before relying on estimates for production financial decisions:

1. Review the official provider pricing pages.
2. Confirm model IDs and availability.
3. Verify input, output, cache, and batch rates.
4. Review pricing thresholds and eligibility conditions.
5. Update the catalogue and its verification date.
6. Re-run calculation and optimization tests.

## 8. Disclaimer

ModelMeter provides estimates based on its configured pricing catalogue and documented assumptions.

Estimates are not provider invoices, guaranteed savings, or contractual pricing commitments.

Always verify current provider pricing and commercial terms before making purchasing or production architecture decisions.
