# HA777 — User Panel / Support Portal (standalone)

Sirf support portal ki files. Admin panel isse completely alag hai (`../admin-panel`).

```
user-panel/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── src/
    ├── main.jsx, App.jsx
    ├── assets/logo.png, banner.png
    ├── components/ Layout, SideMenu, Accordion, ComplaintForm, Icons
    ├── context/ComplaintsContext.jsx   (Firestore)
    ├── data/faq.js
    ├── firebase/config.js
    ├── pages/ Home, About, AllComplaints,
    │          DepositComplaint, WithdrawalComplaint, AccountComplaint
    └── styles/index.css
```

## Local

```bash
npm install
cp .env.example .env     # Firebase details daalein
npm run dev              # http://localhost:5173
```

## Deploy (Vercel — alag project)

```
Framework Preset : Vite
Build Command    : npm run build
Output Directory : dist
Root Directory   : user-panel       ← agar ek hi repo ke andar hai
```

Environment Variables: wahi 6 `VITE_FIREBASE_*` keys.

`vercel.json` me SPA rewrite hai (normal routing `/about`, `/complaints` ke liye).

## Routes

| Route | Page |
|---|---|
| `/` | Home (banner + 4 options + FAQ) |
| `/about` | About |
| `/complaints` | All Complaints |
| `/complaint/deposit` | Deposit Complaint |
| `/complaint/withdrawal` | Withdrawal Complaint |
| `/complaint/account` | Account Complaint |
