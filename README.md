# Swiggy Care-Drop — Product & MCP Studio

Two-sided student nutrition & exam sponsorship platform inside **Swiggy Student Rewards**, built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma (SQLite) + `@modelcontextprotocol/sdk`**.

## Key Features

1. **Synchronized Dual-Phone Product Studio (`/`)**
   - **Student Request Phone**: Goal-based smart curation (`exam_fuel`, `recovery`, `protein`, `celebration`), Single vs. 5-Day Exam Pass (`-15%`), Quick-Add Healthy Boosters, WhatsApp share card with real shareable `/sponsor/[dropId]` links, live dual-track fulfillment sync, and embedded **Care-AI Bundle Copilot**.
   - **Parent 1-Tap UPI Checkout Phone**: Zero-login checkout preview, `100% Food & Health Locked` guarantee, itemized macro breakdown, **Care-AI Nutrition Guard**, 5-Day Pass upgrade toggle, encouragement note presets, and 1-Tap UPI sponsorship persisted to SQLite.
   - **Swiggy MCP Live Tool Trace Console**: Real-time JSON-RPC inspector showing endpoint, tool name, `addressId`, latency (ms), and payloads across `mcp.swiggy.com/food`, `mcp.swiggy.com/im`, and `mcp.swiggy.com/dineout`.
   - **Evaluator P&L Lens**: Unit-economics comparison (Baseline Student Cart vs. Active Care-Drop Cart) + National Campus Rollout Simulator.

2. **Standalone Parent Sponsorship Checkout (`/sponsor/[dropId]`)**
   - Mobile-responsive zero-login route backed by SQLite (e.g. `/sponsor/cd-exam-8250`), syncing sponsorship & dual-track fulfillment milestones back to the Studio via polling.

3. **Swiggy OAuth 2.1 (PKCE `S256` + RFC 7591 DCR) & Read-Only Safety Lock**
   - `/api/auth/swiggy` & `/api/auth/callback` implement Dynamic Client Registration, PKCE `S256`, SQLite token storage (`OAuthSession`), and automatic refresh on `401` / `-32001`.
   - `src/lib/mcp-client.ts` resolves `get_addresses` first, blocks irreversible order mutations (`place_food_order` etc.), and falls back gracefully to `SANDBOX_FALLBACK` campus catalog data when OAuth is not connected.

4. **Hybrid Care-AI Concierge (`/api/ai-concierge`)**
   - Works 100% out of the box via a zero-dependency local intent + MCP tool-router, and optionally upgrades responses with `OPENAI_API_KEY` or `GEMINI_API_KEY` from `.env`.

## Getting Started

```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

Open `http://localhost:3000` (and `http://localhost:3000/sponsor/cd-exam-8250`).
