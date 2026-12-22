# Swiggy Care-Drop — System Architecture

## 1. High-Level Overview

**Swiggy Care-Drop** is a full-stack Next.js 15 (App Router) application connecting two mobile web experiences—**Student Rewards** and **Parent Family Care**—to a shared persistence layer (Prisma + SQLite locally, with automatic in-memory fallback for read-only serverless deployments) and Swiggy's MCP endpoints.

```text
┌──────────────────────────────┐       ┌──────────────────────────────┐
│   Student Phone (Aarav)      │       │   Parent Phone (Mrs. Sharma) │
│  • 1. Request Care           │       │  • 1. Send / Approve         │
│  • 2. Track & Passes         │       │  • 2. Track & History        │
└──────────────┬───────────────┘       └──────────────┬───────────────┘
               │                                      │
               └──────────────┬───────────────────────┘
                              ▼
             Next.js 15 App Router API Layer
      ┌───────────────┬──────────────┬─────────────────┐
      │ /api/drops    │ /api/ai-     │ /api/mcp &      │
      │ /api/family-  │  concierge   │  /api/auth/*    │
      └───────┬───────┴──────┬───────┴────────┬────────┘
              │              │                │
              ▼              │                ▼
  ┌───────────────────────┐  │   ┌────────────────────────────┐
  │ Prisma ORM (SQLite)   │  │   │ Swiggy MCP Servers         │
  │ + Serverless Fallback │  │   │ • mcp.swiggy.com/food      │
  │  (src/lib/demo-store) │  │   │ • mcp.swiggy.com/im        │
  └───────────────────────┘  │   │ • mcp.swiggy.com/dineout   │
                             │   └────────────────────────────┘
                             ▼
                  Hybrid Care-AI Engine
        (Local Constraint Optimizer + Guardrails +
         Optional OpenAI / Gemini Narration)
```

---

## 2. Database Schema (`prisma/schema.prisma`)

| Model | Purpose | Key Fields |
| :--- | :--- | :--- |
| **`StudentUser`** | Verified hostel student account | `id`, `fullName`, `collegeEmail`, `phone`, `collegeName`, `hostelGate`, `isStudentVerified`, `familyCode` (`FAM-8250`) |
| **`ParentUser`** | Verified parent linked to student | `id`, `fullName`, `relation`, `phone`, `isPhoneVerified`, `linkedStudentId` |
| **`CareDrop`** | Food/nutrition box or 5-Day Pass | `id`, `initiatedBy` (`STUDENT_REQUEST` \| `PARENT_SURPRISE`), `isFiveDayPass`, `passDaysTotal`, `passDaysUsed`, `status`, `totalAmount`, `paymentRef`, `gateOtp` |
| **`CareDropItem`** | Line items inside a CareDrop | `vertical` (`FOOD` \| `INSTAMART` \| `DINEOUT`), `title`, `restaurantOrStore`, `price`, `proteinGrams`, `calories`, `isEatRight` |
| **`FulfillmentStep`** | 4-step split fulfillment milestones | `track` (`FOOD_TRACK` \| `INSTAMART_TRACK`), `label`, `timestamp`, `completed`, `sortOrder` |
| **`OAuthSession`** | Swiggy OAuth 2.1 tokens & address | `clientId`, `accessToken`, `refreshToken`, `expiresAt`, `codeVerifier`, `selectedAddressId` |

---

## 3. Order State Machine

Care-Drops support two creation paths and share a unified fulfillment lifecycle:

- **Student-Requested Path:** `DRAFT` → `SENT_TO_PARENT` → `SPLIT_DISPATCHED` (upon Parent UPI approval) → `AT_GATE` → `DELIVERED`
- **Parent-Initiated Surprise Path:** Directly created in `SPLIT_DISPATCHED` (`initiatedBy: "PARENT_SURPRISE"`) with an auto-generated `#SWGxxxx` UPI reference, surfacing a `🎁 Surprise Care-Drop from Mom!` banner on the student's phone.
- **5-Day Exam Pass Path:** Tracks `passDaysUsed` of `passDaysTotal` (`5`), allowing students to trigger `Claim Tonight's 9:30 PM Drop` (`claim_pass_day`) while keeping parents updated on pass utilization.

---

## 4. Security & Safety Guardrails

1. **Gate OTP Privacy Split:** The private 4-digit Gate Pickup OTP (`gateOtp`, e.g. `4829`) is visible on the Student's `Track & Passes` tab to verify handover, while rendered masked (`••••`) on the Parent's `Track & History` tab.
2. **Swiggy MCP Read-Only Safety Lock (`src/lib/mcp-client.ts`):** Irreversible checkout tools (`place_food_order`, `place_order`, `checkout_order`, etc.) are blocked with `403 SAFETY_LOCK_BLOCKED`. Every discovery flow resolves `get_addresses` (`addressId`) first.
3. **Care-AI Family Policy Guardrail (`src/app/api/ai-concierge/route.ts`):** Blocks alcohol, tobacco, energy drinks, cash transfers, gift cards, and prompt-injection patterns (`POLICY_BLOCKED`) before any bundle update or LLM call.
4. **Serverless Resilience (`src/lib/demo-store.ts`):** Automatically falls back to a seeded in-memory store when SQLite is unavailable or read-only (e.g., on Vercel serverless functions without an external Postgres database).
