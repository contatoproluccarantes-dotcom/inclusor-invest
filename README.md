# Inclusor Invest

AI-assisted investment discovery and recommendation based on financial, sustainability, and inclusion criteria.

Inclusor Invest is an investment platform designed to help users discover and understand financial products that match their priorities and values.

Instead of looking only at potential financial returns, the project explores how software can help users understand what their money may be financing.

## Why I built it

Information about potential investment returns is generally easier to find than information about the social and environmental characteristics of the companies and funds behind an investment.

This creates a problem for people who want their investments to reflect their values but do not have the time or technical knowledge to analyze financial products themselves.

I built Inclusor Invest to explore how AI and software can make this process more accessible.

## How it works

The platform takes the user's financial goals, investment preferences, and the causes they care about, then evaluates financial products using multiple criteria.

At a high level:

```text
User priorities
     ↓
Financial goals & preferences
     ↓
Financial product data
     ↓
Evaluation methodology
     ↓
AI-assisted recommendation
     ↓
Explanation + results
```

The recommendation problem is therefore not simply a search or filtering problem. A useful result needs to consider financial characteristics alongside user preferences, sustainability, inclusion, and accessibility.

The AI layer helps process this information and present recommendations and explanations in language that users without an investment background can understand.

This creates engineering challenges around data representation, multi-dimensional evaluation, recommendation logic, AI-assisted reasoning, and explainability.

## Evaluation methodology

A central part of the project is its proprietary evaluation methodology.

It was developed through research into 100+ scientific studies and conversations with 40+ Brazilian families and people with disabilities.

The methodology considers factors beyond conventional financial information, including:

- Environmental criteria
- Social criteria
- Governance
- Disability inclusion
- Accessibility
- Alignment with user priorities

The goal is to turn these dimensions into information that can actually be used when comparing financial products, rather than leaving them as abstract sustainability labels.

## Research-driven development

Development has combined:

- Scientific research
- Financial research
- User interviews
- Product experimentation
- User feedback
- AI integration

The objective was to build a system adapted to the Brazilian context rather than simply reproducing assumptions from financial markets in other countries.

## Impact

Inclusor Invest is part of the broader Inclusor AI initiative.

Across its products, Inclusor has reached 9,000+ users and generated 100,000+ interactions.

The Invest application is currently available as a mobile application.

## Technical overview

### Stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, shadcn/ui (Radix), TanStack Query, Recharts, Framer Motion
- **Data:** a small document store (`src/api/local`) persisted in the browser's localStorage, with one JSON Schema per collection in `src/api/schemas`
- **Auth:** local e-mail/password accounts (salted SHA-256), stored on the device
- **AI:** Anthropic Messages API, called through a tiny proxy in `server/aiProxy.js` that keeps the API key on the server side
- **Exports:** jsPDF, html2canvas and docx for reports

### Architecture

```text
React pages
   │  backend.entities / backend.auth / backend.integrations / backend.functions / backend.agents
   ▼
src/api/client.js ── src/api/local/        data store, auth, AI helpers
   │
   ▼
Vite dev / preview server
   └── POST /api/ai/messages  →  server/aiProxy.js  →  Anthropic API
```

```text
src/
├── api/
│   ├── client.js        the app's data layer (single entry point)
│   ├── local/           store, entities, auth, AI helpers
│   ├── schemas/         one JSON Schema per collection
│   ├── functions/       impact calculation, asset details, welcome content
│   ├── agents/          the investment-interview chat agent and its tool loop
│   └── seed/            sample asset catalogue loaded on first run
├── components/
├── lib/
└── pages/
server/
└── aiProxy.js           AI proxy mounted on the Vite dev/preview server
```

## Running locally

Requirements: Node.js 18+ and an Anthropic API key (only needed for the AI features).

```bash
npm install
cp .env.example .env.local      # then add ANTHROPIC_API_KEY
npm run dev                     # http://localhost:5173
```

Other scripts:

```bash
npm run build      # production build in dist/
npm run preview    # serves the build, AI proxy included
npm run lint
```

### Notes on this edition

- Accounts and data are saved in the browser you use, so each browser starts empty. Clearing site data resets the app.
- No e-mails are sent: sign-up logs you in right away, and password recovery is not available.
- Google sign-in is not included; use e-mail and password.
- The asset catalogue that ships with this repository is **sample data** (every asset is marked "(exemplo)"). It exists so the discovery, scoring and portfolio screens can be explored; it is not investment advice.
- The investment chat runs an agent loop (`src/api/agents`): the model can read the asset catalogue and create or update the user's investor profile, portfolio and recommendations through tool calls.
