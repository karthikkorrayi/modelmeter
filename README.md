# ModelMeter

**Estimate LLM workload costs and identify potential savings through model and usage optimizations.**

ModelMeter is a cost-optimization prototype for developers and early-stage AI startups. It helps users estimate monthly LLM spending and evaluate optimization strategies using a deterministic TypeScript calculation engine.

## Features

- **Workload management:** Enter and validate LLM workload details.
- **Cost estimation:** Calculate estimated monthly input and output token costs.
- **Model downgrade:** Identify lower-cost models that meet the selected quality requirement.
- **Prompt caching:** Estimate savings from repeated prompt prefixes.
- **Batch processing:** Estimate savings for batch-eligible requests.
- **Model routing:** Identify potentially cheaper models for eligible workloads.
- **Meterline committed capacity:** Demonstrate an illustrative committed-capacity discount assumption.
- **Unified optimization dashboard:** Compare baseline and optimized monthly costs, estimated savings, optimization stages, and assumptions.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Validation | Zod |
| Testing | Node.js test runner, tsx |
| Styling | CSS |

## Project Structure

```text
modelmeter/
├── client/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── schemas/
│   │   └── services/
│   │       ├── calculations/
│   │       ├── optimization/
│   │       └── pricing/
│   ├── .env.example
│   └── package.json
├── PRICING_SOURCES.md
└── README.md
```

## Prerequisites

- Node.js (compatible with the project's dependencies)
- npm

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/karthikkorrayi/modelmeter.git
cd modelmeter
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment

Copy the example environment file:

```bash
cp .env.example .env
```

Default local configuration:

```env
PORT=4000
CLIENT_URL=http://localhost:5173
```

### 4. Start the backend

```bash
npm run dev
```

The backend runs at:

`http://localhost:4000`

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure frontend environment

Copy the example environment file:

```bash
cp .env.example .env
```

Leave `VITE_API_URL` empty for local development. Vite proxies API requests to the backend on port 4000.

### 7. Start the frontend

```bash
npm run dev
```

Open:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/pricing` | Retrieve supported model pricing |
| POST | `/api/workloads/validate` | Validate a workload |
| POST | `/api/calculate` | Calculate baseline workload costs |
| POST | `/api/optimize` | Generate unified optimization results |
| POST | `/api/optimize/model-downgrade` | Evaluate model downgrade opportunities |
| POST | `/api/optimize/prompt-caching` | Evaluate prompt caching savings |
| POST | `/api/optimize/batch-processing` | Evaluate batch processing savings |
| POST | `/api/optimize/model-routing` | Evaluate model routing opportunities |
| POST | `/api/optimize/meterline-committed-capacity` | Calculate illustrative committed-capacity savings |

## Optimization Methodology

ModelMeter uses deterministic TypeScript functions to calculate workload costs and estimated savings.

The optimization engine evaluates:

1. Model downgrade opportunities.
2. Prompt caching opportunities.
3. Batch processing opportunities.
4. Model routing opportunities.
5. Illustrative committed-capacity savings.

The unified optimizer avoids adding model downgrade and model routing savings together when they represent competing model-selection strategies.

Optimization stages use a proportional estimation approach. Results are estimates, not guaranteed production billing outcomes.

## Pricing Sources and Assumptions

Model pricing is maintained in:

`server/src/services/pricing/catalogue.ts`

Pricing source references and methodology are documented in:

[`PRICING_SOURCES.md`](./PRICING_SOURCES.md)

Prices are expressed in USD per million tokens. Provider pricing can change, so catalogue values should be verified against official provider pricing before being used for production financial decisions.

The Meterline committed-capacity discount is an illustrative assessment assumption, not a guaranteed commercial offer.

## Testing

Run backend tests:

```bash
cd server
npm test
```

Build the backend:

```bash
npm run build
```

Build the frontend:

```bash
cd client
npm run build
```

The backend test suite covers workload validation, cost calculations, optimization strategies, edge cases, and unified optimization behavior.

## Production Configuration

The frontend supports a configurable backend URL through:

```env
VITE_API_URL=https://your-backend-service.example.com
```

The backend supports:

```env
PORT=4000
CLIENT_URL=https://your-frontend-domain.example.com
```

For production deployment, configure the frontend and backend URLs in the respective hosting providers. Do not commit production secrets or environment files.

## Current Scope and Limitations

This version is a working optimization prototype.

The current implementation does not include:

- AI-powered natural-language workload intake.
- Database-backed workload or report persistence.
- User authentication.
- Public report sharing.
- Email delivery or lead capture.
- Guaranteed provider discounts or production billing integrations.

The application provides cost estimates based on its configured pricing catalogue and documented assumptions. It should not be treated as a replacement for provider billing data.

## License

This project is currently an assessment prototype. No open-source license has been specified.