# AI Tutoring System

Multi-agent AI tutoring system that assesses student knowledge, identifies gaps, checks prerequisites, and delivers personalized lessons with complete pedagogical decision tracing via [agent-inspect](https://github.com/rajudandigam/agent-inspect).

## Features

- **Assessment Agent** — evaluates student knowledge level and identifies gaps
- **Curriculum Agent** — plans lessons with prerequisite checking via a knowledge graph
- **Explanation Agent** — generates age-appropriate explanations and comprehension checks
- **Pedagogical audit trail** — every decision traced to `.agent-inspect/tutoring/`

## Quick Start

```bash
npm install
cp .env.example .env
npm run demo
```

By default, `MOCK_TOOLS=true` uses deterministic fake LLM responses — no API key required.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run demo` | Run a sample tutoring session (mock mode) |
| `npm run validate` | Typecheck + all tests |
| `npm run test` | Run unit and integration tests |
| `npm run test:e2e` | Run end-to-end scenario tests |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run typecheck` | Type-check without emitting |

## Architecture

```
Student Profile
      │
      ▼
Assessment Agent ──► knowledge gaps, level
      │
      ▼
Curriculum Agent ──► prerequisite check + lesson plan
      │
      ▼
Explanation Agent ──► teaching content + comprehension check
      │
      ▼
agent-inspect trace (.agent-inspect/tutoring/)
```

## Live Mode

Set a real OpenAI API key and disable mocks:

```bash
OPENAI_API_KEY=sk-... MOCK_TOOLS=false npm run demo
```

## Testing

Tests use fake LLM adapters for deterministic results:

```bash
npm run validate
npm run test:e2e
```

## License

MIT
