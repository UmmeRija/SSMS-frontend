# SmartSociety — Clifton Heights Society Management

React front end for a role-based housing society management system. Built with Vite, React, and Tailwind CSS v4.

## Getting started

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173` by default.

## Demo accounts

| Role            | Username        | Password      |
|-----------------|-----------------|---------------|
| Administrator   | `admin`         | `admin123`    |
| Resident        | `ahmed.raza`    | `resident123` |
| Security Guard  | `gate.usman`    | `guard123`    |

You can also go to `/sitemap` to see every route in the app.

## Architecture

```
src/
├── components/
│   ├── layout/        # App shell, sidebar, topbar, route guards
│   └── ui/            # Reusable UI kit (Button, Card, Badge, Modal, etc.)
├── context/
│   └── AuthContext.jsx   # Login/logout, session persistence
├── data/
│   ├── db.js             # localStorage-backed mock store + pub/sub
│   └── seed.js           # Seed data for development
├── hooks/
│   └── useCollection.js  # Reactive collection hook
├── services/            # Business logic — swap these for API calls later
│   ├── billingService.js
│   ├── visitorService.js
│   ├── gateService.js
│   ├── complaintService.js
│   ├── amenityService.js
│   ├── noticeService.js
│   ├── residentService.js
│   └── staffService.js
├── utils/
│   ├── format.js        # PKR formatting, date helpers
│   └── id.js            # Lightweight ID generator
└── pages/
    ├── resident/         # 8 resident-facing screens
    ├── guard/            # 4 guard-facing screens
    └── admin/            # 6 admin-facing screens
```

## Connecting to the real backend

The service files in `src/services/` currently read and write through `src/data/db.js`,
which uses `localStorage` as a stand-in for the API. When the backend is ready, replace
the function bodies in each service file with `fetch`/`axios` calls — the component layer
doesn't change.
