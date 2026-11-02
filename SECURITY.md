# Security — Environment Variables

Sensitive values **must never** be committed to Git. Set them only in:

| Environment | Where to set secrets |
|-------------|---------------------|
| **Production (Railway)** | Railway → your backend service → **Variables** |
| **Local development** | `backend/.env` (gitignored) |

## Required on Railway (production)

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing (min 32 random characters) |
| `STRIPE_SECRET_KEY` | Stripe payments (`sk_live_…` or `sk_test_…`) |
| `STRIPE_PUBLISHABLE_KEY` | Must match live/test mode of secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook verification |
| `CLOUDINARY_*` | Image uploads |
| `RESEND_API_KEY` | Order emails on Railway |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Bootstrap admin (optional) |

Use `backend/railway.env.example` as a checklist — it contains **placeholders only**.

## What must NOT be in code

- MongoDB URIs with username/password
- `sk_live_` / `sk_test_` Stripe secret keys
- `whsec_` webhook secrets
- `JWT_SECRET` or session secrets
- `RESEND_API_KEY`, `OPENAI_API_KEY`, Cloudinary API secret

The backend reads secrets via `process.env.*` only. On Railway startup, `lib/envSecurity.js` **exits** if `MONGODB_URI` or `JWT_SECRET` is missing in production.

## Frontend (Hostinger)

- `frontend/public/api-config.js` — **API URL only** (no Stripe secret keys)
- Stripe publishable key is fetched at runtime from `GET /api/public/stripe-config`
- Copy `api-config.example.js` if you need a template

## Audit before deploy

```bash
cd backend
npm run audit:secrets
```

## If secrets were ever committed to Git

1. **Rotate immediately**: MongoDB password, JWT secret, Stripe keys, Resend key
2. Remove leaked files from Git history (or treat repo as compromised)
3. Never commit `backend/.env` or `frontend/.env`

Generate a strong JWT secret (Node):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
