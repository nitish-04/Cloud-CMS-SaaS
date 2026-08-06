# CMS-CLOUD SAAS ☁️

Hey! Welcome to the repository for **CMS-CLOUD SAAS**, a complete shop management system built specifically for local ISPs and Cable TV operators. 

If you've ever run a local network business, you know the struggle: chaotic Excel sheets, lost cash collection receipts, and messy renewals. I built this app to replace all that manual bookkeeping with a clean, fast, and completely digital system. 

It handles everything from keeping track of subscriber recharges and outstanding balances, to managing field agents and staff permissions.

---

## ✨ What does it actually do?

### 🏢 Multi-Tenant Isolation
It's built for scale. If 10 different ISP owners sign up, they all get their own completely isolated "Shop".
- **Zero data bleed:** Different shops can have customers with the same Card Numbers or IDs and the database won't complain.
- **Secure:** We use strict Row Level Security (RLS) in Supabase so your staff only sees your shop's data.

### 💸 The Billing Engine
Managing money shouldn't be stressful.
- **True Feed:** A chronological ledger of every single cash collection and credit renewal. It automatically links new payments to past debts.
- **Bulletproof Transactions:** If the server crashes exactly when a payment is processing, the database handles it via atomic RPC functions. No "half-paid" ghost bills.
- **Smart Expiries:** The dashboard handles hundreds of customers on different billing cycles and flags them natively (Due Soon, Expiring Today, Overdue).

### 👥 Staff & Field Agent Management
You probably don't want your field workers seeing your total revenue.
- **Granular Permissions:** Create roles like "Area Manager" or "Field Agent".
- **Toggle Features:** Hide the analytics dashboard from workers, but let them do cash collections on the street. Changes sync instantly to their accounts.

### ⚡ Built for Speed
- **Bulk Importer:** Drag and drop your massive Excel/CSV customer lists and the app will parse them, filter duplicates, and auto-detect areas.
- **Daily Exports:** One-click CSV exports so you can tally your end-of-day cash with your agents.

---

## 🛠️ What's under the hood?

I wanted a stack that was lightning fast but also highly secure. Here's what it runs on:

* **Frontend:** Next.js 14 (App Router, TypeScript, Tailwind CSS). Recently overhauled with a gorgeous, lightweight monochrome glassmorphism UI!
* **Backend:** FastAPI (Python 3.11+, Pydantic v2). Super fast and typed.
* **Database & Auth:** Supabase (PostgreSQL, GoTrue Auth). Handles our complex transaction logic and Row Level Security.

### Security stuff I care about:
- **XSS Shield:** Every input is aggressively sanitized to strip malicious scripts.
- **CSRF Protection:** Hardened `access_token` cookies (`SameSite=Strict`).
- **Live Sync:** We don't trust stale JWTs. We fetch fresh metadata from the Admin API so if you revoke a worker's access, they're instantly locked out.

---

## 🚀 Running it locally

Want to spin it up yourself? Here's how:

### 1. The Setup
You'll need Node.js 20+, Python 3.11+, and a Supabase account.

Create a `.env.supabase` file in the root:
```env
SUPABASE_URL=your-project-url
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
```

And a `.env` in the root:
```env
SECRET_KEY=your-random-secret-key
ENVIRONMENT=development
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 2. Boot up the Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Or .\venv\Scripts\activate if you're on Windows
pip install -r requirements.txt
python main.py
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

*(Note: Make sure to run the provided SQL scripts in your Supabase SQL Editor to set up the RPC functions and constraints!)*

---

Feel free to poke around the code, open issues, or submit PRs if you want to contribute!
