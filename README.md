# Strata — Standalone HTML, CSS & JavaScript Edition

A complete, flagship SaaS-style workspace built with **only pure HTML, CSS, and JavaScript** — zero frameworks, zero Node.js/npm setup, and zero build step required. Just download, unzip, and open **`index.html`** in any modern browser.

## How to Run
1. Download or extract `strata-html-css-js.zip`.
2. Double-click **`index.html`** to open it in Chrome, Edge, Firefox, or Safari.
3. Click **Create free account** to register and start managing your personal projects immediately.

## Features Included
- **Multi-User Authentication**
  - Register with full name, email, and strong password (live strength meter)
  - Sign in, sign out, and rotate/revoke active session token
  - Salted **PBKDF2-SHA256** password hashing via Web Crypto API (with pure-JS SHA-256 fallback so `file://` works everywhere)
  - Forgot Password & Reset Password flow with expiring one-time tokens
  - Protected routes enforced by hash router + session check
- **Personalized Dashboard**
  - Time-aware welcome greeting
  - Live KPI cards (Total, Active, Completed, Attention Needed)
  - Status bar chart & priority mix distribution bars
  - Recently updated projects & upcoming deadlines
  - Light / Dark / System theme toggle with persistence
  - Responsive mobile drawer & `Ctrl+K` / `⌘K` Command Palette
- **Full CRUD Workspace**
  - Create, Read, Update, Pin, and Delete projects (with confirmation dialog)
  - Table View (with inline status dropdown) & Card Grid View toggle
  - Debounced search, multi-facet filters (Status, Priority, Category), sorting & pagination
  - Project Detail screen with Milestone checklist CRUD (auto-calculates progress!)
  - Optional **Load Starter Templates** button for instant exploration
- **Settings & Account Management**
  - Profile editor with avatar accent color picker
  - Password change (requires current password)
  - Workspace preferences (Theme, Default View, Timezone)
  - **Export JSON** backup download
  - Password-confirmed **Delete Account** (removes all owned records)

## File Structure
```text
strata-html-css-js/
├── index.html       # Semantic entry HTML shell
├── css/
│   └── styles.css   # Complete light/dark SaaS design system
├── js/
│   ├── crypto.js    # Salted PBKDF2-SHA256 hashing & token generator
│   ├── store.js     # Owner-scoped localStorage data & analytics layer
│   └── app.js       # SPA router, views, CRUD modals & interactions
└── README.md
```

## Storage Note
Because this edition runs purely in the browser without a backend server, all accounts and projects persist locally in **`localStorage`** inside the browser you use. If you want multi-device **MongoDB** persistence with a **Node.js + Express** API ready for Vercel and Render, see the companion full-stack project in `../strata/`.
