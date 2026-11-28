# HA777 — Support Portal + Admin Panel

## Structure

```
index.html              → React app entry (support portal)
app/                    → React source (portal)
  src/main.jsx
  src/App.jsx
  src/components/       → Layout, SideMenu, Accordion, ComplaintForm, Icons
  src/pages/            → Home, About, AllComplaints, Deposit/Withdrawal/Account
  src/context/          → ComplaintsContext (localStorage)
  src/styles/index.css
  src/data/faq.js
admin/                  → Admin panel (plain HTML, NOT React)
  login.html  index.html  settings.html  complaint-detail.html
  css/admin.css
  js/ (auth.js, login.js, admin.js, complaint-detail.js, settings.js, data.js)
  firebase/config.js
.env.example            → Firebase config template
```

## Setup

```bash
npm install
cp .env.example .env      # apni Firebase details daalein
npm run dev
```

- Support Portal → `http://localhost:5173/`
- Admin Panel   → `http://localhost:5173/admin/login.html`

## Firebase

1. `.env` me Firebase config bharo
2. Firebase Console → Authentication → Sign-in method → **Email/Password** enable karo
3. Authentication → Users → admin ka email + password add karo
4. Admin panel auto-login (logout tak) `browserLocalPersistence` se chalta hai

## Routes (Portal)

| Route | Page |
|---|---|
| `/` | Home (banner + 4 options + FAQ) |
| `/about` | About |
| `/complaints` | All Complaints |
| `/complaint/deposit` | Deposit Complaint |
| `/complaint/withdrawal` | Withdrawal Complaint |
| `/complaint/account` | Account Complaint |

## Build

```bash
npm run build     # → dist/
```
