# GAHNA — Frontend

Customer website for the GAHNA jewellery store. React 19 + Vite + React Router.
The API lives in the separate [jwellary_website_backend](https://github.com/priyakashinagar/jwellary_website_backend) repo.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173 — /api is proxied to http://localhost:5000
npm run build      # production build in dist/
npm run lint       # ESLint
npm run format     # Prettier
```

Start the backend first (see its README) so pages can load products.

## Environment

Copy `.env.example` to `.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend URL in production, e.g. `https://api.gahna.in`. Leave empty in development. |
| `VITE_GOOGLE_LOGIN` | `true` to show "Continue with Google" on the login page |

## Structure

```
src/
├── components/   common (UI kit) · layout · home · product · cart · account
├── pages/        Home, Shop, ProductDetail, Cart, Wishlist, Checkout, OrderSuccess, PaymentFailed, TrackOrder, NotFound
│   ├── auth/     Login, Register, VerifyOtp, ForgotPassword, ResetPassword
│   ├── account/  Profile, Orders, OrderDetail, Addresses, ChangePassword
│   └── info/     About, Contact, FAQ, Care Guide, policy pages
├── layouts/      MainLayout, AccountLayout, AuthLayout
├── routes/       lazy-loaded routes, ProtectedRoute / GuestRoute
├── context/      Settings, Auth, Shop (cart + wishlist), UI
├── services/     all backend calls
├── hooks/        useAsync, useDebounce, useSeo, useInView, useLockBodyScroll
├── utils/        formatting, pricing, validators, storage, Razorpay
└── styles/       global, components, pages
```

Imports use the `@/` alias (`@/components/common`, `@/services`…).

## Deploy on Vercel

1. Deploy the backend first and note its URL (e.g. `https://jwellary-website-backend.vercel.app`).
2. Vercel → **Add New Project** → import this repo. The **Vite** preset comes from `vercel.json`.
3. **Environment Variables**:

   | Key | Value |
   | --- | --- |
   | `VITE_API_URL` | backend URL — no trailing slash, without `/api` |
   | `VITE_GOOGLE_LOGIN` | `false` |

4. Deploy. `vercel.json` serves `index.html` for every route, so links like `/product/…` work on refresh.
5. Put the frontend URL in the backend's `FRONTEND_ORIGIN` and redeploy the backend.

`VITE_*` values are baked in at build time — redeploy after changing them.
