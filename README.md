# Archy

CLI architecture advisor for indie hackers. Get opinionated tech stack recommendations powered by Claude.

You describe your project idea, Archy asks a few questions, searches a curated tools database, and generates an `ARCHITECTURE.md` with a concrete stack, cost estimates, and next steps.

## Quick Start

```bash
# Requires Node 20+
npm install -g archy-ai

# Set your Anthropic API key
export ANTHROPIC_API_KEY=sk-ant-...

# Interactive mode
archy init

# Agent mode (for AI coding agents)
archy init --agent --idea "meeting scheduler SaaS for small teams"
```

## How It Works

Archy uses Claude with tool use to drive an architecture conversation. Claude has access to a curated database of 21 developer tools across 5 categories and uses these tools during the conversation:

- **search_tools** — query by category, tags, pricing, or free-text
- **get_tool_details** — full details for a specific tool
- **ask_user** — gather requirements (Clack prompts in interactive mode, config in agent mode)
- **generate_architecture_document** — render the final ARCHITECTURE.md

The conversation follows a natural flow: discover your needs, research options, pick one tool per category, and generate the document.

## Modes

### Interactive (for humans)

```bash
archy init
```

Walks you through a conversation with polished terminal prompts. Claude asks about your idea, budget, scale, and preferences, then recommends a stack.

### Agent (for AI coding agents)

```bash
# Pass the idea directly
archy init --agent --idea "todo app with teams"

# Full config
archy init --agent --config '{"idea": "SaaS app", "budget": "50/mo", "scale": "startup", "preferences": ["postgres", "next.js"]}'

# Pipe from stdin
echo '{"idea": "blog platform"}' | archy init --agent
```

Agent mode outputs structured JSON to stdout and writes `ARCHITECTURE.md` to disk. No interactive prompts.

## Options

```
archy init [options]

--agent          Run in agent mode (no interactive prompts)
--idea <idea>    Project idea (agent mode)
--config <json>  JSON config with pre-filled answers
--output <path>  Output path (default: ./ARCHITECTURE.md)
--model <model>  Claude model: sonnet, haiku, opus (default: sonnet)
```

## Tools Database

Archy includes a curated database of developer tools with structured metadata:

| Category | Tools |
|----------|-------|
| Auth | Clerk, Supabase Auth, Better Auth, Auth0, Lucia |
| Database | Supabase, PlanetScale, Turso, Neon, MongoDB Atlas |
| Hosting | Vercel, Railway, Fly.io, Render, Coolify |
| Payments | Stripe, Lemon Squeezy, Paddle |
| Monitoring | Sentry, Better Stack, LogSnag |

Each tool entry includes pricing tiers, estimated monthly costs, when-to-use/when-not-to-use guidance, limitations, alternatives, complexity rating, and maturity level.

## Example Output

Running `archy init --agent --idea "meeting scheduler SaaS for small teams"` generates:

```markdown
# Meeting Scheduler SaaS — Architecture

> A meeting scheduling platform for small teams...

## Tech Stack

| Category | Tool | Est. Cost/mo |
|----------|------|-------------|
| Authentication | **Supabase Auth** | Free–$25 |
| Database | **Supabase** | Free–$25 |
| Hosting | **Vercel** | Free–$20 |
| Payments | **Lemon Squeezy** | Free–$50 |

## Cost Estimate

| Scenario | Monthly Cost |
|----------|-------------|
| Low (free tiers) | $0 |
| Mid (moderate usage) | $5 |
| High (production) | $120 |

## Next Steps
1. Set up Next.js project...
2. Create Supabase project...
...
```

## Development

```bash
git clone https://github.com/sshtomar/ArchyAI.git
cd ArchyAI
npm install
npm run build
node dist/index.js init
```

## License

MIT
