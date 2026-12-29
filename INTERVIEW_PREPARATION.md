# Maa Boutique — Technical & Interview Preparation Guide

This document explains how **Maa Boutique** works end-to-end in clear, practical English based directly on the implemented codebase.

---

## 1. How the Project Works (High-Level Architecture)
Maa Boutique is a **MERN Stack** (MongoDB, Express.js, React.js, Node.js) women's fashion e-commerce application split into two clean layers:
- **`client/` (Frontend SPA):** Built with React 18, Vite, React Router v6, and Tailwind CSS. It renders the storefront, handles client-side routing (`/shop`, `/product/:slug`, `/cart`, `/checkout`, `/account`, `/admin`), manages interactive cart/wishlist state, and communicates with the backend via a centralized API helper (`client/src/utils/api.js`).
- **`server/` (Backend REST API):** Built with Node.js, Express, and Mongoose. It connects to MongoDB Atlas, exposes REST endpoints under `/api/*`, enforces JWT authentication and role-based access control (`customer` vs `admin`), validates coupons, prices, stock, and totals on the server, and serves uploaded images from `/uploads`.

---

## 2. Frontend and Backend Communication
All API calls go through `apiRequest(path, options)` in `client/src/utils/api.js`:
- In **local development**, `VITE_API_URL` is empty, so requests go to `/api/...` and `client/vite.config.js` proxies `/api` and `/uploads` to `http://localhost:5000`.
- In **production (Vercel)**, `VITE_API_URL` points to the deployed Node/Express server URL (e.g., `https://your-api.onrender.com`), so requests go directly to `${VITE_API_URL}/api/...`.
- The helper automatically attaches `Authorization: Bearer <token>` from `localStorage`, parses JSON errors consistently, and throws readable error messages for the UI.

---

## 3. React Component & State Structure
- **`AuthContext.jsx`:** Stores the logged-in user (`user`), handles `login`, `register`, `logout`, `updateProfile`, `changePassword`, and saved delivery addresses (`addAddress`, `deleteAddress`). On page refresh, it validates the stored JWT via `GET /api/auth/me`.
- **`StoreContext.jsx`:** Loads products and categories from `/api/products` and `/api/categories` (with loading, error, and retry states), manages `cart`, `wishlist`, `appliedCoupon`, `buyNowItem`, `recentlyViewed`, and `quickViewProduct`. When a user logs in, it automatically syncs guest cart and wishlist items with MongoDB via `/api/cart/sync` and `/api/wishlist/sync`.
- **Reusable Components:** `Navbar.jsx` (sticky header, category dropdown, debounced search suggestions, responsive mobile drawer), `ProductCard.jsx` (4:5 portrait ratio, secondary hover image, mobile touch actions), `QuickViewModal.jsx`, `Footer.jsx`, `Toast.jsx`, and `ErrorBoundary.jsx`.

---

## 4. REST API Overview
- **Products & Categories:** `GET /api/products` (server-side filtering, sorting, pagination), `GET /api/products/suggestions`, `GET /api/products/:idOrSlug`, `GET /api/categories`.
- **Auth & Account:** `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me`, `PUT /api/auth/change-password`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST/DELETE /api/auth/addresses`.
- **Cart & Wishlist (Protected):** `GET/PUT/DELETE /api/cart`, `POST /api/cart/sync`, `GET /api/wishlist`, `POST /api/wishlist/toggle`, `POST /api/wishlist/sync`.
- **Coupons, Orders & Reviews:** `POST /api/coupons/validate`, `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/cancel`, `GET/POST /api/reviews/:productId`.
- **Contact & Newsletter:** `POST /api/contact`, `POST /api/newsletter/subscribe`, `POST /api/newsletter/unsubscribe`.
- **Admin (Protected + Admin Role):** `/api/admin/stats`, `/api/admin/products` (CRUD + archive), `/api/admin/upload-multiple`, `/api/admin/categories`, `/api/admin/orders`, `/api/admin/coupons`, `/api/admin/customers`, `/api/admin/enquiries`, `/api/admin/newsletter`, `/api/admin/reviews`.

---

## 5. MongoDB Integration & DNS Fix
- `server/src/config/bootstrap.js` loads `server/.env` first and checks `dns.getServers()`. On Windows, Node.js can default to `127.0.0.1` for DNS, which fails `mongodb+srv://` SRV queries. Configuring `dns.setServers(['1.1.1.1', '8.8.8.8'])` before Mongoose connects fixes SRV resolution.
- `server/src/config/db.js` connects to MongoDB Atlas using `MONGODB_URI`, falls back to system DNS/DoH SRV resolution if needed, and in production (`NODE_ENV=production`) refuses to silently fall back to temporary in-memory storage.
- Schemas in `server/src/models/` (`User`, `Product`, `Category`, `Order`, `Coupon`, `Review`, `ContactEnquiry`, `Newsletter`) include indexes (`slug`, `email`, `category`, `orderNumber`, text search index on products, and unique compound index `{ productId, userId }` on reviews).

---

## 6. Authentication & Security Flow
1. Passwords are never stored in plain text — `User.js` hashes them with `bcryptjs` (`pre('save')` hook).
2. On login/registration, the backend signs a 7-day JWT containing `{ id, email, role, name }`.
3. `protect` middleware verifies the JWT on protected routes; `adminOnly` middleware verifies `req.user.role === 'admin'`.
4. Password reset checks whether real SMTP credentials (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) exist and uses `nodemailer`; if unconfigured, it honestly returns `503` instead of faking email delivery.

---

## 7. Search, Cart, Wishlist, and Checkout Flows
- **Search & Filters:** `ShopPage.jsx` uses a 250ms debounced search input combined with category pills, price range, size, colour, stock, sale toggles, sorting, and Load More pagination. `Navbar.jsx` also provides live debounced search suggestions.
- **Wishlist & Cart:** Work for both guests (`localStorage`) and authenticated users (persisted in MongoDB and merged on login). Cart items track `(productId, size, color)` separately, merge identical variants, and cap quantities at available stock.
- **Checkout & Orders:** Never trusts client prices or totals! `dataStore.createOrder()` re-fetches every product from MongoDB, checks stock, validates coupons, recalculates subtotal, shipping (`Free >= ₹2,999`, else `₹149`), 5% GST, and final total, prevents duplicate clicks via `idempotencyKey`, and atomically decrements `stock` using `{ _id, stock: { $gte: qty } }` with rollback on error.

---

## 8. Mobile Responsiveness & Image Optimization
- **Root Cause Fixed:** The desktop landscape hero image previously cropped out the model on narrow phones, and the mobile header overflowed `390px` (`448px` total width) due to wide logo tracking and too many inline icon buttons.
- **Solutions Implemented:**
  - Art-directed `<picture>` hero: dedicated portrait image (`/images/hero-mobile.jpg`, `object-cover object-top`) with text stacked cleanly below on mobile (`< 768px`), and landscape editorial banner (`object-[78%_20%]`) on tablet/desktop.
  - Compact mobile header (Hamburger, responsive logo, Search, Bag with live badge; Account & Wishlist inside the mobile drawer on `< 640px`), guaranteeing zero horizontal overflow from `320px` to `1920px`.
  - Consistent `4:5` portrait product cards with mobile 2-column grid (`grid-cols-2`), WebP Unsplash photography (`fm=webp`), lazy loading on below-the-fold images, `fetchPriority="high"` on the hero, and `object-contain` portrait thumbnails in the cart.

---

## 9. Common Interview Questions & Answers

**Q1. Why did `/shop` return 404 on Vercel after deployment, and how did you fix it?**
> Because React Router handles `/shop` on the client side, but Vercel looks for a static file at `/shop` when the page is refreshed directly. I added `vercel.json` (and `client/vercel.json`) with a rewrite rule sending non-API, non-asset routes to `/index.html`, while explicitly excluding `/api/*`, `/assets/*`, and `/images/*` so API calls aren't swallowed.

**Q2. Why did the live site show "0 Pieces Available" and 404s on API calls?**
> `api.js` was calling relative `/api/products`, which only works locally via Vite's proxy. On Vercel, there was no backend running at that origin. I updated `api.js` to read `VITE_API_URL`, added proper error/retry UI in `StoreContext` and `ShopPage`, and configured dynamic CORS on Express to accept the Vercel frontend origin.

**Q3. How do you prevent price tampering or double-orders during checkout?**
> The frontend only sends `productId`, `size`, `color`, `quantity`, `couponCode`, and an `idempotencyKey`. The Express backend fetches authoritative prices, stock, and coupon rules from MongoDB, calculates totals on the server, checks `idempotencyKey` uniqueness to prevent duplicate orders, and uses conditional atomic stock updates (`stock: { $gte: quantity }`) with rollback if any item fails.

**Q4. How did you handle guest vs. logged-in cart and wishlist persistence?**
> Guests store cart and wishlist items in `localStorage`. When a user signs in, `StoreContext` triggers `POST /api/cart/sync` and `POST /api/wishlist/sync`, merging guest items with MongoDB without losing either set and clamping quantities to live stock.

**Q5. How did you solve the MongoDB Atlas `querySrv ECONNREFUSED` issue on Windows?**
> Node.js v24 on Windows defaulted its c-ares DNS server to `127.0.0.1`, which blocked SRV resolution. I added `bootstrap.js` before Mongoose loads to set DNS servers to `['1.1.1.1', '8.8.8.8']` when `127.0.0.1` is detected, plus a system DNS/DoH fallback in `db.js`.

**Q6. What happens if MongoDB is down in production?**
> Unlike development mode, when `NODE_ENV=production` and MongoDB fails to connect, `db.js` sets `mode: 'disconnected'` instead of silently using in-memory storage, `/api/health` returns HTTP `503`, and DB-backed endpoints fail fast with a clear error.
