# Model Tiers and Selection Assumptions

## Purpose

ModelMeter uses three internal quality tiers to constrain model recommendations:

- Basic
- Standard
- High

These tiers are application metadata. They are not official provider quality certifications or independent benchmark results.

## Configured catalogue

| Provider | Model ID | Internal tier |
|---|---|---|
| OpenAI | gpt-6-luna | Basic |
| OpenAI | gpt-6.1-terra | Standard |
| Anthropic | claude-sonnet-5-6 | High |
| Anthropic | claude-haiku-5-5 | Basic |

The catalogue also contains task-support metadata and pricing fields.

## Tier ordering

The application assigns these ranks:

| Tier | Rank |
|---|---:|
| Basic | 1 |
| Standard | 2 |
| High | 3 |

A recommendation must meet or exceed the workload's configured quality requirement.

## Recommendation behavior

Model downgrade recommendations consider cheaper eligible models within the supported provider constraints.

Model routing recommendations can consider cheaper eligible models across providers.

The unified optimizer compares the total estimated savings from these two approaches and selects the higher-saving alternative. It does not combine both model-selection strategies.

## Important limitations

- Internal quality tiers are heuristic classifications.
- They do not guarantee equivalent output quality.
- Task compatibility is based on catalogue metadata.
- The catalogue is small and is not an exhaustive list of provider models.
- Model IDs, availability, task support and prices must be independently verified before production billing decisions.
- Users should evaluate recommended models on their own representative workloads before switching.

## Future improvements

- Add documented benchmark evidence for tier assignments.
- Expand provider and model coverage.
- Track model version and pricing update dates.
- Add configurable quality and latency constraints.
- Allow users to validate recommendations against evaluation datasets.
