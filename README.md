# eqp-portal

Permittee-facing SvelteKit application for the EQP platform. External applicants use this to register, submit permit applications, upload documents, and track permit status.

## Prerequisites

- Node.js >= 20
- npm
- Supabase running (local or remote)
- eqp-api running and accessible

## Setup

```bash
npm install
cp .env.example .env
# Fill in environment variables
npm run dev
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server on port 5173 |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Lint source with ESLint |
| `npm run typecheck` | Type-check with svelte-check |
| `npm run test:unit` | Run unit tests |

## Architecture

- **SvelteKit** with adapter-node for deployment
- **Supabase Auth** for registration and login (session cookies)
- **TailwindCSS** for styling
- All API calls go through SvelteKit server routes — the browser never calls eqp-api directly
- Profile and session loaded in the root layout server load function

## Environment Variables

See `.env.example` for the complete list with descriptions.
