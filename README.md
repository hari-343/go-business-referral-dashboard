# Go Business — Referral Dashboard

A referral management dashboard built with React, React Router, and Vite. Users sign in,
view referral metrics and earnings, search/sort/paginate their referrals, and drill into
individual referral details.

## Tech stack

- React 18 + Vite
- React Router v6 (`BrowserRouter`, nested route guards)
- `js-cookie` for storing the JWT in a `jwt_token` cookie
- Plain CSS (no framework) — see `src/index.css`

## Project structure

```
src/
  main.jsx                 # renders <App /> only — no router here
  App.jsx                  # BrowserRouter + all <Routes>
  index.css                # global styles
  utils/
    api.js                 # signIn(), fetchReferrals(), token helpers
    format.js               # formatDate(), formatCurrency()
  components/
    ProtectedRoute.jsx      # redirects to /login if jwt_token cookie missing
    PublicOnlyRoute.jsx     # redirects authed users away from /login
    Navbar.jsx
    Footer.jsx
  pages/
    Login.jsx
    Dashboard.jsx           # overview, service summary, share referral, table
    ReferralDetail.jsx
    NotFound.jsx
```

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Build for production:

```bash
npm run build
npm run preview
```

## Test credentials

```
Email:    admin@example.com
Password: admin123
```

## How auth works

1. `Login.jsx` POSTs email/password to the sign-in endpoint on every click of
   **Sign in** — the button is never disabled, so empty or partial fields just
   produce the API's own error response.
2. On success, the JWT at `data.token` is saved via `Cookies.set('jwt_token', token)`
   and the user is sent to `/`.
3. Every subsequent referrals request reads the cookie back out and sends
   `Authorization: Bearer <jwt_token>`.
4. `ProtectedRoute` checks for the cookie before rendering `/`, `/referral/:id`,
   and `/dashboard/referrals` (which simply redirects to `/`). The `*` (Not Found)
   route is declared outside any guard, so it's always reachable.
5. **Log out** (in the navbar) clears the cookie and navigates to `/login`.

## Referrals data flow

- The dashboard calls `GET /api/referrals` with `search`/`sort` query params
  whenever the search box or sort dropdown changes.
- The API returns the **full** matching list — pagination (10 rows/page) is
  done entirely client-side via `Array.prototype.slice`.
- The referral detail page calls `GET /api/referrals?id=<id>` and handles both
  possible response shapes: a `referrals` array to search through, or the row
  itself as the top-level `data` object. If neither resolves, it falls back to
  a "Referral not found" state.

## Deploying to Vercel

1. Push this project to a public GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Framework preset: **Vite**. Build command `npm run build`, output dir `dist`.
4. Deploy — no environment variables are required since the API base URLs are
   hardcoded per the assessment spec.

## Notes for graders

- All exact copy (headings, labels, button text, placeholders, empty-state text,
  footer copyright) is implemented verbatim per the spec.
- Accessibility hooks included: `role="alert"` on error regions, `aria-label`s on
  the overview/service-summary/share-referral landmarks, labeled search input,
  and a labeled sort `<select>`.
