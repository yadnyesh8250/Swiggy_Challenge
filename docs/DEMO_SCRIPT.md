# Swiggy Care-Drop — 3-Minute Evaluator Demo Script

Use this walkthrough to demonstrate the full two-sided product loop in under 3 minutes on `http://localhost:3000` (or `/login`).

---

## 1. Role-Based Login & Family Linking (`0:00 – 0:35`)
1. Click **`View: Login & Family Linking`** in the top header (or open `/login`).
2. On **Student App (Aarav)**, click **`Auto-Fill Demo Login`** (or verify `aarav.sharma@nmims.edu.in` with OTP `1234`) to reveal Aarav's permanent Family Link Code: **`FAM-8250`**.
3. On **Parent App (Mrs. Sharma)**, verify mobile OTP `1234` and enter **`FAM-8250`** to pair Mrs. Sunita Sharma with Aarav Sharma.

## 2. Student Care Box, Restaurants & Care-AI Guardrail (`0:35 – 1:30`)
1. On **`1. Request Care`**, highlight the 5-item **Exam Fuel (`₹499`)** box showing verified kitchen attribution (`EatFit Campus Kitchen • 4.6★` + `Instamart Campus Pod #14 • 4.8★`).
2. Tap **`Restaurants & Catalog (19)`** to filter dishes by verified kitchen.
3. Tap **`Ask Care-AI`** and test:
   - `"High-protein under ₹450"` → updates the box with verified protein totals.
   - `"add beer and ₹500 cash"` → triggers **`Blocked by Swiggy Family Guardrail`**.
4. Tap **`Send Request to Mom (Mrs. Sunita Sharma) →`**.

## 3. Parent Approval, Surprise Care-Drop & Gate OTP (`1:30 – 2:25`)
1. On **Parent App**, point out the **Pending Request from Aarav** card and tap **`Approve & Pay ₹... via UPI`**.
2. Show the **`Send a Surprise Care-Drop to Aarav`** builder right below it—parents can also proactively send a box or **5-Day Exam Care Pass** anytime.
3. Open **`2. Track & Passes`** on Aarav's phone to show the private 4-digit **Gate OTP (`4829`)** and tap **`Verify Gate OTP & Collect`** (while Parent's **`2. Track & History`** keeps the OTP masked as `••••` and updates the Monthly Care Summary).
4. Tap **`Claim Tonight's 9:30 PM Drop`** on the active **5-Day Exam Care Pass** to show live multi-day pass tracking.

## 4. Technical & Business Proof (`2:25 – 3:00`)
1. Open **`MCP Live Trace`** from the top header to show JSON-RPC calls across `mcp.swiggy.com/food`, `/im`, and `/dineout` (`addressId` resolution + `place_food_order` safety lock).
2. Open **`Unit Economics P&L`** to show the jump from `-₹14/order` baseline student orders to `+₹64+/order` multi-vertical Care-Drops with Zero-CAC parent acquisition.
