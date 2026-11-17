# Zepto Clone - Quick Commerce Web Application

A modern, responsive, and production-quality Zepto clone built with a **React (Vite) + Tailwind CSS** frontend and a **Flask + SQLAlchemy + MySQL** backend.

---

## Architecture Overview

```
zepto_clone/
├── app.py                     # Existing Flask REST backend with JWT auth & role protection
├── extensions.py              # SQLAlchemy DB instance
├── models/                    # Database models (User, Customer, Product, Inventory, Order, Rider, Delivery)
├── venv/                      # Python virtual environment
└── frontend/                  # Modern React + Vite frontend
    ├── src/
    │   ├── api/               # Centralized Axios client & modular API services
    │   │   ├── client.js      # Interceptors, JWT bearer token attachment & error handling
    │   │   ├── authApi.js     # /login, /register, /user
    │   │   ├── productApi.js  # /products CRUD
    │   │   ├── inventoryApi.js# /inventory stock management
    │   │   ├── customerApi.js # /customers CRUD
    │   │   ├── orderApi.js    # /orders creation & cancellation
    │   │   ├── riderApi.js    # /riders & /riders/assigned
    │   │   └── deliveryApi.js # /deliveries assignment & status tracking
    │   ├── components/
    │   │   ├── common/        # Navbar, Footer, Modal, ConfirmDialog, SkeletonLoader, ProtectedRoute
    │   │   ├── customer/      # ProductCard, CategoryBar, HeroBanner, FloatingCartBar
    │   │   └── admin/         # AdminLayout, StatCard
    │   ├── context/
    │   │   ├── AuthContext.jsx# Authentication & role management
    │   │   └── CartContext.jsx# Persistent shopping cart & order calculations
    │   ├── pages/
    │   │   ├── customer/      # HomePage, ProductsPage, ProductDetailPage, CartPage, CheckoutPage, OrderConfirmationPage, MyOrdersPage
    │   │   ├── auth/          # LoginPage, RegisterPage
    │   │   └── admin/         # AdminDashboard, AdminProducts, AdminInventory, AdminOrders, AdminDeliveries, AdminRiders, AdminCustomers, AdminUsers
    │   └── utils/
    │       ├── imageMap.js    # High-quality grocery product imagery mapping
    │       └── formatters.js  # Currency & status badge formatters
    └── package.json
```

---

## Quick Start Guide

### 1. Start the Flask Backend (Port 5000)

In your terminal / PowerShell:
```powershell
# Activate Python virtual environment and run Flask app
.\venv\Scripts\python.exe app.py
```
Backend runs at: `http://127.0.0.1:5000`

### 2. Start the React Frontend (Port 3000)

In a separate terminal / PowerShell:
```powershell
cd frontend
npm run dev
```
Frontend runs at: `http://localhost:3000`

---

## Authentication

The application supports JWT-based authentication with role-based access control (RBAC).

- Admin: Access to administrative operations.
- Customer: Access to shopping and order-related features.

Configure your own accounts locally. Do not publish passwords or secret credentials.

## Key Features Implemented

### Customer Quick Commerce Interface
- **10-Minute Delivery Experience**: Express badges, real-time store stock availability, delivery countdowns.
- **Home & Catalog Browsing**: High-impact promotional hero banner, category pills (Dairy, Bakery, Fruits, Staples, etc.), search bar with instant query filtering.
- **Product Details & Recommendations**: Dedicated product view with high-res imagery, nutritional & delivery guarantees, similar items in category.
- **Shopping Cart**: Real-time quantity controls, bill breakdown, express delivery fee calculation (free over ₹199), handling fee, coupon support (`ZEPTO100`).
- **Checkout & Order Placement**: Integrates directly with `POST /orders` using existing customer IDs (`cust_id`), product IDs, and quantities.
- **Order Confirmation & Tracking**: Animated 4-step delivery pipeline (Confirmed → Packing → In Transit → Delivered).
- **My Orders**: Previous order history with status badges and linked delivery tracking.

### Admin Operations Console (`/admin`)
- **Dashboard Overview**: Live store analytics calculated from real MySQL database data (revenue, orders, stock units, out-of-stock count, fleet count).
- **Product Management**: View, add, edit, and delete products with price validation and duplicate handling.
- **Inventory Management**: Micro-warehouse stock tracking, low stock (<20) alerts, out-of-stock highlights, initial stock creation & replenishment.
- **Order Management**: Monitor all incoming orders, filter by status, cancel orders with automatic inventory restoration.
- **Delivery Dispatcher**: Assign available fleet riders to confirmed orders (`POST /deliveries`), advance delivery status (`Picked Up` → `In Transit` → `Delivered`), update payment states.
- **Fleet & Rider Management**: View rider contact information and real-time active delivery assignments.
- **Customer Management**: View customer profiles, add, edit, and remove customers.
- **User Accounts**: Manage registered system users and role privileges.
