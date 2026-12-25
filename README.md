# Bali Sakura Travel

Bali travel website for the Japanese market. English first; Japanese (`/ja`) comes next.

| Part       | Stack                                                                    |
| ---------- | ------------------------------------------------------------------------ |
| `frontend` | Next.js 16 (App Router, Cache Components), Tailwind CSS v4, next-intl    |
| `backend`  | Express 5, TypeScript, Prisma + PostgreSQL, Zod, JWT (access + refresh)  |
| Dev infra  | Docker Compose: PostgreSQL (port 5434), Mailpit email catcher (8025)     |

## Getting started

```bash
# 1. Database + mail catcher
docker compose up -d

# 2. Backend (http://localhost:4000)
cd backend
cp .env.example .env          # then set real JWT secrets
npm install
npm run db:migrate            # create tables
npm run db:seed               # create the super admin from SEED_ADMIN_* in .env
npm run dev

# 3. Frontend (http://localhost:3000)
cd ../frontend
cp .env.example .env.local
npm install
npm run dev
```

Password-reset emails go to Mailpit at http://localhost:8025.

## Backend architecture

Each request goes through four layers. A layer only calls the one below it.

```
routes/        HTTP paths + middleware (auth, roles, validation, rate limits)
controllers/   Reads the request, calls a service, shapes the response, sets cookies
services/      Business logic (signup, login, token rotation, password reset)
repositories/  All database access via Prisma
```

Shared code lives in `validators/` (Zod schemas), `middlewares/`, `utils/` (JWT, hashing, cookies, `ApiError`), `lib/` (Prisma client, mailer) and `templates/` (emails).

Every response looks like `{ success: true, data }` or `{ success: false, error: { code, message, details? } }`.

## Authentication

**Access token** — a JWT that lasts 15 minutes. It is returned in the JSON body and kept only in memory on the frontend. It is sent as `Authorization: Bearer …`.

**Refresh token** — a JWT that lasts 7 days, stored in the `bst_refresh` cookie (`httpOnly`, `SameSite=Lax`, `path=/api/auth`). Only its SHA-256 hash is stored in the database.

- **Rotation:** every call to `/auth/refresh` revokes the old token and issues a new one in the same "family".
- **Reuse detection:** if a token that was already rotated is used again, the whole family is revoked and that session is signed out.
- **Concurrency:** the frontend sends only one refresh at a time. It de-duplicates refreshes within a tab and uses the Web Locks API across tabs, so rotation never looks like reuse.
- **Same origin:** Next.js forwards `/api/*` to Express (`next.config.ts` rewrites), so the cookie is first-party in every environment.
- **Password reset:** the reset token is single-use and expires in 30 minutes. A successful reset revokes all of the user's sessions. `forgot-password` gives the same answer whether or not the email exists.

| Method | Endpoint                    | Access             |
| ------ | --------------------------- | ------------------ |
| POST   | `/api/auth/signup`          | Public (rate-limited) |
| POST   | `/api/auth/login`           | Public (rate-limited) |
| POST   | `/api/auth/refresh`         | Refresh cookie     |
| POST   | `/api/auth/logout`          | Refresh cookie     |
| POST   | `/api/auth/logout-all`      | Logged in          |
| POST   | `/api/auth/forgot-password` | Public (5 per hour) |
| POST   | `/api/auth/reset-password`  | Reset token        |
| GET    | `/api/auth/me`              | Logged in          |
| GET    | `/api/admin/ping`           | `SUPER_ADMIN` only |

**Roles:** `SUPER_ADMIN` manages site content, and `CUSTOMER` is the role every signup gets. Protect a route with `authenticate, authorize('SUPER_ADMIN')`. On the frontend, `<RequireAuth roles={[...]}>` handles redirects for a better experience. The real check always happens in the API.

## Frontend structure

```
messages/en.json          All UI text (add ja.json for Japanese)
src/i18n/                 next-intl routing, request config, locale-aware Link/router
src/proxy.ts              Locale routing (Next 16 renamed middleware to "proxy")
src/app/[locale]/(site)/  Pages with header and footer: home, /account, /admin
src/app/[locale]/(auth)/  Split-screen auth pages: login, signup, forgot/reset password
src/lib/api.ts            Fetch client: in-memory access token, silent refresh, retry
src/context/AuthProvider  Session state, plus login / signup / logout
src/components/           ui/, layout/, auth/, brand/
```

The sakura palette is defined in `src/app/globals.css` (`sakura-50` … `sakura-950`, plus the neutral `ink-*` scale). Use it like any Tailwind colour, e.g. `bg-sakura-600`.

## Adding Japanese

1. Add `"ja"` to `locales` in `frontend/src/i18n/routing.ts`.
2. Create `frontend/messages/ja.json` with the same keys as `en.json`.
3. Translate the API error messages. Today the UI shows the backend's English `message`. Map `error.code` to translated text in `components/auth/useErrorMessage.ts`.

The backend already stores each user's `preferredLocale` (`en` or `ja`). Reset-password links use it to point to `/ja/...`. The Noto Sans JP font is already loaded.
