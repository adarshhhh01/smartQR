# SmartQR Business Platform

SmartQR is a business-managed QR/NFC directory. Customers do **not** create accounts and do **not** register shops. Only an authenticated administrator can create, edit, activate, or delete businesses.

## Customer flow

1. Customer scans the universal QR code or taps a shop-specific NFC tag.
2. The universal QR opens `/identify`; customer enters the shop's 4-digit code.
3. A shop-specific NFC URL opens that business directly.
4. The public profile displays the business's active links. No customer account or registration is involved.

## Admin flow

1. Admin signs in at `/admin/login`.
2. Admin registers a shop from **Businesses → Add business** and enters its name, logo, address and description.
3. Admin adds the business destinations (Google Reviews, WhatsApp, Instagram, Maps, website, etc.).
4. Admin assigns a unique 4-digit Shop ID manually or asks the API to generate one. MongoDB's unique index prevents duplicate IDs.
5. Admin selects Active or Inactive and creates the shop.
6. The shop configuration page generates a shop-specific QR PNG, shows the QR URL, provides the NFC URL, and displays the 4-digit Shop ID to hand over to the owner.
7. Admin downloads the QR image for printing, writes the NFC URL to a physical NFC tag using a compatible NFC-writing app, then tests both destinations.

There is no public shop registration endpoint or registration inbox.

## Requirements

- Node.js 20 LTS or newer
- MongoDB 7+ (local or MongoDB Atlas)
- npm

## Local setup (Windows PowerShell)

### 1. Configure backend

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` and set:

- `MONGODB_URI`: working MongoDB connection string
- `JWT_SECRET`: unique random value of at least 32 characters
- `ADMIN_EMAIL`: administrator email
- `ADMIN_PASSWORD`: unique password with at least 12 characters
- `FRONTEND_URL=http://localhost:5173`

Generate a strong JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Install and create the first administrator (this does not create demo businesses). If the configured email already exists, the password is left unchanged by default:

```powershell
npm install
npm run seed
npm run dev
```

Backend health check: `http://localhost:5000/api/health`

### 2. Configure frontend (new terminal)

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The frontend pins Vite's Rollup dependency to the official WebAssembly build (`@rollup/wasm-node`) to avoid Windows Code Integrity policies blocking Rollup's native `.node` binary on some machines.

`frontend/.env` for local development:

```env
VITE_API_URL=http://localhost:5000/api
VITE_PUBLIC_BASE_URL=http://localhost:5173
```

Open `http://localhost:5173`.

## CORS configuration

The backend reads `FRONTEND_URL` as a comma-separated allowlist of exact origins. For local development it must be exactly:

```env
FRONTEND_URL=http://localhost:5173
```

Do not include a path such as `/identify`, do not add a trailing slash, and do not use the frontend URL as the API URL. If you change `.env`, restart the backend process. CORS middleware is registered before API routes and handles `OPTIONS` preflight requests.

Verify preflight from PowerShell:

```powershell
curl.exe -i -X OPTIONS http://localhost:5000/api/public/verify-code -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type"
```

Expected response: `204 No Content` and an `Access-Control-Allow-Origin: http://localhost:5173` header. If you do not see that header, confirm the process listening on port 5000 is this backend and that its `.env` has the correct `FRONTEND_URL`.

## Production deployment

Deploy frontend and backend separately. Configure:

Backend environment:

```env
PORT=5000
MONGODB_URI=<production MongoDB URI>
JWT_SECRET=<unique random secret, 32+ characters>
ADMIN_EMAIL=<administrator email>
ADMIN_PASSWORD=<strong unique password>
FRONTEND_URL=https://your-real-frontend-domain.example
```

Frontend build environment:

```env
VITE_API_URL=https://your-real-backend-domain.example/api
VITE_PUBLIC_BASE_URL=https://your-real-frontend-domain.example
```

Use the real deployed domains, HTTPS on both services, MongoDB network restrictions, backups, and a managed persistent rate-limit store before scaling the API to multiple instances. Rebuild/redeploy the frontend after changing `VITE_*` variables.


## Vercel frontend deployment

The frontend is a Vite + React Router SPA. Deploy the `frontend/` directory as the Vercel project root.
Use build command `npm run build` and output directory `dist`.

Set these Vercel Production Environment Variables:

```env
VITE_API_URL=https://smartqr-gy44.onrender.com/api
VITE_PUBLIC_BASE_URL=https://YOUR-VERCEL-DOMAIN
```

`frontend/vercel.json` rewrites SPA routes to `index.html`, so direct visits and refreshes on
`/admin/login`, `/admin`, `/identify`, `/qr/...`, and `/nfc/...` are handled by React Router.

On the Render backend, set `FRONTEND_URL` to the exact deployed frontend origin, for example
`https://YOUR-VERCEL-DOMAIN` (no path and no trailing slash). If both the Render static site
and Vercel domain are used, comma-separate both origins.

The production `npm start` command runs the idempotent admin seed first, then starts the API.
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Render. The seed creates the configured admin only
when it does not already exist; it does not overwrite an existing password. To rotate an
existing admin password, use the documented explicit `--reset-password` procedure.

## QR and NFC behaviour

- Every shop has its own QR URL: `https://your-real-frontend-domain.example/qr/<businessId>`. The QR opens that shop's public profile and its active business links directly; QR scans are recorded as `qr`.
- Every shop has its own NFC URL: `https://your-real-frontend-domain.example/nfc/<businessId>`. Write this URL to the physical NFC tag with a compatible NFC-writing app; NFC taps are recorded as `nfc`.
- The 4-digit Shop ID is the owner's/customer-support fallback. Customers can enter it at `/identify`; that lookup is recorded as `code`.
- The application generates the QR image but does not physically program NFC chips. NFC writing requires a compatible NFC-enabled phone and tag-writing app.

## Notes

- No sample admin credentials or demo businesses are created automatically.
- `npm run seed` creates the administrator if missing and never changes an existing password by default. To explicitly rotate the password for the email in `ADMIN_EMAIL`, update `ADMIN_PASSWORD` in `backend/.env` and run `npm run seed -- --reset-password`. The command updates only that matching admin account; it does not create a duplicate.
- Public customer lookup is intentionally unauthenticated; all business management endpoints require an admin JWT.
