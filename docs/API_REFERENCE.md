# Swiggy Care-Drop — API Reference

All routes are implemented under `src/app/api/` with Zod request validation and JSON responses (`{ ok: boolean, ... }`).

---

## 1. Family Authentication (`/api/family-auth`)

- **`GET /api/family-auth`** — Returns the current `student` and `parent` records.
- **`POST /api/family-auth`** — Supports:
  - `student_send_otp` (`{ collegeEmail, phone }`)
  - `student_verify_otp` (`{ otp }` — demo OTP: `1234`)
  - `student_logout`
  - `parent_send_otp` (`{ phone }`)
  - `parent_verify_otp` (`{ otp }`)
  - `parent_link_family` (`{ familyCode: "FAM-8250" }`)
  - `parent_logout`
  - `demo_login_all` / `demo_reset_auth`

---

## 2. Care-Drops (`/api/drops` & `/api/drops/[dropId]`)

- **`GET /api/drops`** — Lists all `CareDrop` records with `items` and ordered `fulfillmentSteps`.
- **`POST /api/drops`** — Creates a new `CareDrop` (`STUDENT_REQUEST` in `DRAFT`, or `PARENT_SURPRISE` directly in `SPLIT_DISPATCHED`).
- **`GET /api/drops/[dropId]`** — Fetches a single Care-Drop (e.g., `cd-exam-8250`).
- **`PATCH /api/drops/[dropId]`** — Supports `action`:
  - `switch_goal` (`exam_fuel` | `recovery` | `protein` | `celebration`)
  - `add_item` / `remove_item` / `swap_item`
  - `toggle_pass` (`isFiveDayPass`)
  - `send_to_parent` / `cancel_request`
  - `sponsor_upi` (records `paymentRef: "SWGxxxx"` and advances to `SPLIT_DISPATCHED`)
  - `claim_pass_day` (increments `passDaysUsed` on a 5-Day Pass)
  - `advance_fulfillment` / `verify_gate_otp` (`{ otp: "4829" }`) / `reset_demo`

---

## 3. Hybrid Care-AI Concierge (`/api/ai-concierge`)

- **`GET /api/ai-concierge`** — Returns active hybrid engine status and supported intents.
- **`POST /api/ai-concierge`**

```json
{
  "dropId": "cd-exam-8250",
  "persona": "student",
  "prompt": "High-protein under ₹450"
}
```

Possible `actionTaken` values:
- `UPDATED_BUNDLE`: Applies composable diet/budget/macro constraints and updates SQLite items.
- `RESTAURANT_AUDIT`: Lists verified EatRight kitchens & Instamart Pod details.
- `NUTRITION_AUDIT`: Reports protein, calories, sugar, caffeine, and allergen details.
- `POLICY_BLOCKED`: Blocks restricted items (alcohol, cash, gift cards) and prompt injections.
- `OUT_OF_SCOPE`: Deflects non-food/off-topic requests safely.

---

## 4. Swiggy MCP & OAuth 2.1 (`/api/mcp`, `/api/auth/swiggy`, `/api/auth/callback`)

- **`GET /api/mcp?action=listTools`** — Lists MCP tools across `food`, `im`, and `dineout`.
- **`GET /api/mcp?action=browseCatalog`** — Returns the 19-item EatRight/Instamart/Dineout catalog plus MCP traces.
- **`POST /api/mcp`** — Executes read/discovery tools (`get_addresses` first, then `search_restaurants`, `get_restaurant_menu`, `search_products`). Returns `403 SAFETY_LOCK_BLOCKED` for checkout mutations like `place_food_order`.
- **`GET /api/auth/swiggy?action=connect`** — Performs RFC 7591 Dynamic Client Registration + PKCE `S256` authorization URL generation; **`/api/auth/callback`** exchanges the code for tokens.
