
# ModelMeter Pricing Sources

All prices are stored in USD per million tokens.

## Supported models

| Provider | Model | Input | Output |
|---|---|---:|---:|
| OpenAI | gpt-6-luna | 0.10 | 0.50 |
| OpenAI | gpt-6.1-terra | 1.00 | 5.00 |
| Anthropic | claude-sonnet-5-6 | 2.00 | 10.00 |
| Anthropic | claude-haiku-5-5 | 0.10 | 0.50 |

## Official sources

- OpenAI: https://developers.openai.com/api/docs/pricing
- Anthropic: https://platform.claude.com/docs/en/about-claude/pricing

## Pricing methodology

- Prices are USD per million tokens.
- Input and output tokens are calculated separately.
- Baseline cost excludes caching and batch discounts.
- Unknown models are rejected.
- Prices must be reverified against official sources.
- Each catalogue entry stores its source and verification date.

## Limitations

- This is an initial catalogue, not an exhaustive provider catalogue.
- Taxes, regional pricing, service tiers and other additional charges
  are not included in the baseline calculation.
- Pricing may change; verify before relying on estimates for billing.
