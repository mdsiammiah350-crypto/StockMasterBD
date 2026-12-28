# StockMasterBD — Inventory Management System

StockMasterBD is a full-stack Inventory Management System built with React, Vite, Tailwind CSS, Express, Node.js, and MongoDB/Mongoose.

## Features

- **Role-Based Authentication**: First-run administrator setup, staff self-registration, bcrypt password hashing, JWT authentication (`HttpOnly; SameSite=None; Partitioned` cookie + in-memory Bearer token), protected routes, and Admin vs Staff role guards.
- **Dashboard**: 8 live KPI cards (Total Products, Categories, Suppliers, Stock Quantity, Sales, Purchase Amount, Low Stock, Out of Stock), 6-month Sales/Purchases/Profit chart, Top Selling Products, Recent Transactions, and Low Stock Alerts.
- **Product Management**: Full CRUD, unique SKU & barcode, Category & Supplier references, pricing, min stock level, search, category filter, stock status filter, pagination, and image uploads.
- **Category Management**: Full CRUD with images and a modal listing all products under each category.
- **Supplier Management**: Full CRUD with company details, contact info, images, and products supplied by each vendor.
- **Purchase Management**: Multi-item supplier purchase orders with automatic stock increments and StockMovement audit logging.
- **Sales Management**: Multi-item customer invoices with live stock checks preventing overselling, automatic stock deduction, and downloadable PDF invoices.
- **Stock Tracking**: Stock In, Stock Out, and Admin-only Stock Adjustments with negative-stock prevention, low/out-of-stock alerts, and full movement history ledger.
- **Reports & Analytics**: Daily Sales, Weekly Sales, Monthly Sales, Purchases, Product Stock, Low Stock, and Profit Estimation reports with date-range filters, search, charts, PDF export, and formula-safe CSV export.
- **User Management, Profile & Settings**: Admin-only user management, profile/password updates, and workspace settings (company name, BDT/USD currency, invoice prefixes, default low-stock threshold, staff self-registration toggle).

## Architecture

```
stockmasterbd/
├── server.js                  # Root entry shim delegating to backend/src/server.js
├── vite.config.js             # Root Vite config (JavaScript)
├── backend/                   # Modular Express + MongoDB/Mongoose Backend (JavaScript)
│   ├── package.json
│   ├── .env.example
│   ├── uploads/               # Local image upload fallback directory
│   ├── data/                  # Persistent local data store (when MONGODB_URI is unset)
│   └── src/
│       ├── server.js          # Express entry point (API + Vite middleware)
│       ├── config/            # env.js, db.js, dataStore.js
│       ├── models/            # Mongoose schemas (User, Product, Category, Supplier, Purchase, Sale, StockMovement, Setting)
│       ├── controllers/       # 12 MVC controllers
│       ├── services/          # dbService.js & reportService.js
│       ├── routes/            # 12 REST API route files
│       ├── middleware/        # auth.js, errorHandler.js, rateLimiter.js
│       └── utils/             # apiError.js, validators.js, imageUpload.js
└── frontend/                  # React + Vite + Tailwind CSS Frontend (JavaScript/JSX)
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    ├── public/                # Static assets & favicon.svg
    └── src/
        ├── assets/images/     # Studio product & warehouse photography
        ├── components/        # Reusable UI components (Button, Input, Card, Loader, Modal, Pagination, etc.)
        ├── context/           # AuthContext.jsx, SettingsContext.jsx, ToastContext.jsx
        ├── hooks/             # useDebounce.js, useAsyncData.js
        ├── layouts/           # PublicLayout.jsx (Header + Footer) & AppLayout.jsx (Sidebar + Navbar + Footer)
        ├── pages/             # LandingPage, Login, Register, Dashboard, Products, Categories, Suppliers, Purchases, Sales, Stock, Reports, Users, Profile, Settings, 404
        ├── routes/            # ProtectedRoute.jsx
        ├── services/          # api.js (Axios client)
        ├── utils/             # format.js (Currency, Date, PDF export)
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

## Database Setup (MongoDB / Mongoose)

The app includes full Mongoose schemas under `backend/src/models/` with ObjectId references, unique SKU/email/invoice constraints, validation, timestamps, and transactions.

- **Local Preview (Zero-Config)**: When `MONGODB_URI` is empty, StockMasterBD automatically persists all data to disk in `backend/data/stockmasterbd.json` so every feature runs immediately.
- **MongoDB Atlas / Local MongoDB**: Set `MONGODB_URI` in `.env` (or environment secrets):
  ```env
  MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/stockmasterbd?retryWrites=true&w=majority"
  ```
  Restart the server and it automatically connects via Mongoose.

## Image Upload Setup (Cloudinary / ImgBB / Local)

Uploads are validated for MIME type, magic bytes, and size (max 5 MB).

- **Cloudinary**: Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env`.
- **ImgBB**: Or set `IMGBB_API_KEY` in `.env`.
- **Default**: If neither provider is configured, uploaded files are stored safely under `backend/uploads/` and served at `/uploads/<filename>`.

## REST API Overview

| Module | Endpoints | Access |
| :--- | :--- | :--- |
| Auth | `GET /api/auth/status`, `POST /api/auth/setup-admin`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/change-password` | Public / Auth |
| Dashboard | `GET /api/dashboard` | Auth |
| Products | `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` | Read: Auth · Write: Admin |
| Categories | `GET /api/categories`, `GET /api/categories/:id/products`, `POST/PUT/DELETE /api/categories` | Read: Auth · Write: Admin |
| Suppliers | `GET /api/suppliers`, `GET /api/suppliers/:id/products`, `POST/PUT/DELETE /api/suppliers` | Read: Auth · Write: Admin |
| Purchases | `GET /api/purchases`, `POST /api/purchases` | Auth |
| Sales | `GET /api/sales`, `POST /api/sales` | Auth |
| Stock | `GET /api/stock/movements`, `GET /api/stock/alerts`, `POST /api/stock/adjust` | Adjust: Admin · In/Out: Auth |
| Reports | `GET /api/reports`, `GET /api/reports/export/csv` | Auth |
| Users | `GET/POST/PUT/DELETE /api/users` | Admin |
| Upload | `POST /api/upload` | Auth |
| Settings | `GET /api/settings`, `PUT /api/settings` | Read: Auth · Write: Admin |

## Running Locally

```bash
npm install
cp .env.example .env
npm run dev
```

For production build and start:

```bash
npm run build
npm start
```

On first launch, open the app and create your administrator account on the one-time setup screen. Once created, the setup screen permanently locks and standard Sign In is active.

## Practical Examination Checklist (13 Mandatory Requirements · 80 Marks)

| # | Technology / Topic | Marks | Implemented Location |
| :- | :--- | :-: | :--- |
| 1 | **Mongoose Schema & Model** | 6 | `backend/src/models/` (`User`, `Category`, `Supplier`, `Product`, `Purchase`, `Sale`, `StockMovement`, `Setting`) with types, required fields, validations, unique SKU/email/invoice, and `timestamps: true`. |
| 2 | **CRUD Operations** | 8 | Full REST API Create, Read, Update, Delete for Products, Categories, Suppliers, and Users (`backend/src/controllers/` + `backend/src/routes/`). |
| 3 | **Modular Server Architecture** | 6 | Strict MVC layers: `backend/src/routes/`, `backend/src/controllers/`, `backend/src/services/`, `backend/src/models/`, `backend/src/middleware/`, `backend/src/config/`, `backend/src/utils/`. |
| 4 | **Mongoose Populate** | 5 | `ObjectId` references across `Product` (`category`, `supplier`), `Purchase` (`supplier`, `createdBy`, `items.product`), `Sale` (`createdBy`, `items.product`), and `StockMovement` (`product`, `createdBy`) fetched with `.populate()` in `backend/src/services/dbService.js`. |
| 5 | **Tailwind CSS** | 6 | Responsive light-theme UI across mobile, tablet, laptop, and desktop using Tailwind CSS v4 utility classes (`frontend/src/index.css` & all pages/components). |
| 6 | **Express Middleware & Rate Limiting** | 6 | `cors()`, `express.json()`, `apiRateLimiter`, and `authRateLimiter` (`express-rate-limit`) configured in `backend/src/server.js` and `backend/src/middleware/rateLimiter.js`. |
| 7 | **Error Handling Middleware** | 4 | Centralized `errorHandler` and `notFoundHandler` in `backend/src/middleware/errorHandler.js` handling `ApiError`, Multer errors, Mongoose duplicate key (`11000`), and `ValidationError`. |
| 8 | **Authentication (JWT + bcrypt)** | 10 | Register, Login, Logout, first-run Admin setup, `bcryptjs` password hashing (12 rounds), `jsonwebtoken` verification, `HttpOnly` secure cookies + Bearer token, and RBAC (`admin` / `staff`). |
| 9 | **Frontend Layout & React Router DOM** | 8 | `PublicLayout` (Navbar + Footer), `AppLayout` (Sidebar + Topbar + Outlet + Footer), nested routes, `ProtectedRoute` with role guards, and 404 `NotFoundPage`. |
| 10 | **Context API & Custom Hooks** | 6 | `AuthContext`, `SettingsContext`, `ToastContext` + custom hooks `useDebounce` and `useAsyncData` in `frontend/src/hooks/`. |
| 11 | **Axios & Icon Library** | 5 | Axios client in `frontend/src/services/api.js` performing `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` requests, plus `lucide-react` icons across the UI. |
| 12 | **Reusable Components** | 5 | `frontend/src/components/`: `Button`, `Input`, `Card`, `CardHeader`, `Loader`, `Modal`, `ConfirmModal`, `EmptyState`, `ImageUploader`, `Pagination`, `ProductImage`, `LoadingSkeleton`, and `StockStatusText`. |
| 13 | **Media Upload (Cloudinary / ImgBB)** | 5 | `POST /api/upload` (`uploadController.js` + `imageUpload.js`) supporting Cloudinary, ImgBB, and validated local `/uploads/` storage; returned URLs stored in MongoDB. |
| | **Total** | **80** | **All 13 requirements implemented & connected** |

