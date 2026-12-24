# ModelMeter Architecture

## Overview

ModelMeter is an LLM workload cost estimation and optimization application.

The application consists of:
- React 19 and TypeScript frontend built with Vite.
- Express 5 and TypeScript backend.
- Zod schemas for workload validation.
- An in-memory pricing catalogue.
- Deterministic cost calculation and optimization services.

## System architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F -->|HTTP JSON| A[Express API]
    A --> V[Zod Workload Validation]
    V --> C[Cost Calculator]
    C --> P[Pricing Catalogue]
    V --> O[Unified Optimizer]
    O --> D[Model Downgrade]
    O --> R[Model Routing]
    O --> PC[Prompt Caching]
    O --> B[Batch Processing]
    O --> M[Meterline Capacity]
    O --> F
```

## Frontend

Location: `client/`

- React components and application state are maintained in `src/App.tsx`.
- Styling is maintained in `src/App.css` and `src/index.css`.
- API requests use `VITE_API_URL`.
- When the variable is empty, Vite's development proxy forwards `/api` to `http://localhost:4000`.

## Backend

Location: `server/`

- `src/index.ts`: Express application, middleware and API endpoints.
- `src/schemas/workload.schema.ts`: Zod workload validation.
- `src/services/pricing/catalogue.ts`: model pricing and quality-tier metadata.
- `src/services/calculations/costCalculator.ts`: baseline monthly cost calculation.
- `src/services/optimization/`: individual and unified optimization strategies.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/pricing` | Return pricing catalogue |
| POST | `/api/workloads/validate` | Validate one workload |
| POST | `/api/calculate` | Calculate baseline costs |
| POST | `/api/optimize/model-downgrade` | Model downgrade recommendations |
| POST | `/api/optimize/prompt-caching` | Prompt caching estimate |
| POST | `/api/optimize/batch-processing` | Batch processing estimate |
| POST | `/api/optimize/model-routing` | Model routing recommendations |
| POST | `/api/optimize/meterline-committed-capacity` | Meterline estimate |
| POST | `/api/optimize` | Unified optimization result |

Calculation and optimization endpoints accept a `workloads` array, except the individual workload validation and Meterline endpoint.

## Cost calculation

Monthly input tokens:

`monthlyRequests × avgInputTokens`

Monthly output tokens:

`monthlyRequests × avgOutputTokens`

Each token total is divided by 1,000,000 and multiplied by its corresponding catalogue rate.

Input and output costs are added to obtain the monthly workload estimate.

Unknown provider/model combinations are rejected rather than assigned guessed prices.

## Unified optimization

The optimizer selects the better estimated result between model downgrade and model routing. These are alternatives and are not combined.

It then estimates prompt caching, batch processing and Meterline committed-capacity savings sequentially.

The unified result contains:
- Baseline monthly cost.
- Optimized monthly cost.
- Total estimated savings and savings percentage.
- Selected model strategy.
- Sequential optimization stages.
- Calculation assumptions.

The four sequential stages represent five available strategies because downgrade and routing share one mutually exclusive model-selection stage.

## Deployment

Production frontend: https://modelmeter-bry6.vercel.app/

Production backend: https://modelmeter-api-f5aw.onrender.com

The frontend is deployed on Vercel and the API on Render.

Production frontend environment variable:

`VITE_API_URL=https://modelmeter-api-f5aw.onrender.com`

Backend CORS is configured through `CLIENT_URL`.

## Current limitations

- No database or persistent workload storage.
- No user authentication or account management.
- No AI-powered natural-language workload intake.
- No saved reports, public report links or email delivery.
- No lead capture.
- Pricing catalogue is limited and requires ongoing verification.
- Optimization results are deterministic estimates, not guarantees of actual provider billing.
- Meterline's 20% discount is an illustrative assessment assumption, not a verified commercial offer.
