# HA777 — Admin Panel (standalone)

Sirf admin panel ki files. User panel isse completely alag hai (`../user-panel`).

```
admin-panel/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── public/logo.png
└── src/
    ├── main.jsx
    ├── AdminApp.jsx
    ├── firebase.js
    ├── components/AdminLayout.jsx
    ├── context/AdminAuthContext.jsx
    ├── context/AdminComplaintsContext.jsx
    ├── pages/Login.jsx
    ├── pages/Dashboard.jsx
    ├── pages/ComplaintDetail.jsx
    ├── pages/Settings.jsx
    └── styles/admin.css
```

## Local

```bash
npm install
cp .env.example .env     # Firebase details daalein
npm run dev              # http://localhost:5174
```

## Deploy (Vercel — alag project)

Repo root = ye folder. Vercel settings:

```
Framework Preset : Vite
Build Command    : npm run build
Output Directory : dist
Root Directory   : admin-panel      ← agar ek hi repo ke andar hai
```

Environment Variables (Settings → Environment Variables):
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Routing hash-based hai (`/#/login`, `/#/complaint/H123`) — koi rewrite config ki zaroorat nahi.

## Firebase (ek baar)

1. Authentication → Sign-in method → **Email/Password** enable
2. Authentication → Users → **Add user** (admin email + password)
3. Authentication → Settings → **Authorized domains** → apna admin domain add karo
4. Firestore → Rules → `firestore.rules` (repo root me) paste karke Publish
