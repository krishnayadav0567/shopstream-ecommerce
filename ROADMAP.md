# ShopStream — Complete Project Roadmap, APIs & Data Flow

## 1. High-Level Architecture

```mermaid
flowchart TB
    UI["Frontend: React + TS + Redux Toolkit (:5173)"] -->|"All REST Calls"| GW["API Gateway (:4000)"]

    GW -->|"/api/auth/*"| Auth["1. Auth Service (:4001)"]
    GW -->|"/api/products/*"| Product["2. Product Service (:4002)"]
    GW -->|"/api/orders/*"| Order["3. Order Service (:4003)"]
    GW -->|"/api/payments/*"| Payment["4. Payment Service (:4004)"]
    GW -->|"/api/notifications/*"| Notif["5. Notification Service (:4005)"]

    Order -->|"Sync REST: GET /api/products/:id"| Product

    Auth --- Redis[("Redis (:6379)")]
    Product --- Redis

    Auth --- Mongo[("MongoDB (:27017)")]
    Product --- Mongo
    Notif --- Mongo

    Order --- PG[("PostgreSQL (:5435)")]
    Payment --- PG

    Order -->|"Produce: order.created"| Kafka["Apache Kafka (:9092)"]
    Kafka -->|"Consume: order.created"| Payment
    Payment -->|"Produce: payment.completed"| Kafka
    Kafka -->|"Consume: payment.completed"| Order
    Kafka -->|"Consume: payment.completed"| Product
    Kafka -->|"Consume: order.created & payment.completed"| Notif
```

---

## 2. Infrastructure & Service Ports

| Component | Port | Technology | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | `5173` | React, TypeScript, Vite, Redux Toolkit | User Interface & State Management |
| **API Gateway** | `4000` | Express + `http-proxy-middleware` | Single entry point, routing, JWT check |
| **1. Auth Service** | `4001` | Node, Express, TS, MongoDB, Redis | Register, Login, JWT Cookies, Logout Blacklist |
| **2. Product Service** | `4002` | Node, Express, TS, MongoDB, Redis, Kafka | Catalog, Cache-Aside, Stock Deduction |
| **3. Order Service** | `4003` | Node, Express, TS, PostgreSQL (`pg`), Kafka | Order Creation, Sync Stock Check, Order Status |
| **4. Payment Service** | `4004` | Node, Express, TS, PostgreSQL (`pg`), Kafka | Async Payment Processing |
| **5. Notification Service** | `4005` | Node, Express, TS, MongoDB, Kafka | Order & Payment Alerts |
| **MongoDB** | `27017` | `mongo:7` (Docker) | `shopstream_auth`, `shopstream_products`, `shopstream_notifications` |
| **PostgreSQL** | `5435` | `postgres:16-alpine` (Docker) | `shopstream_orders`, `shopstream_payments` |
| **Redis** | `6379` | `redis:7-alpine` (Docker) | Auth Sessions/Blacklist + Product Caching |
| **Apache Kafka** | `9092` | `apache/kafka:3.7.0` KRaft (Docker) | Async Event Bus (`order.created`, `payment.completed`) |
| **Kafka UI** | `8090` | `provectuslabs/kafka-ui` (Docker) | Visual Topic & Message Inspector |

---

## 3. Microservices & Complete API Reference

### 1. Auth Service (`:4001`) — MongoDB + Redis
- **DB:** `shopstream_auth` (`users` collection)
- **Redis Keys:** `session:<userId>` (EX: 3600), `blacklist:<token>` (EX: 3600)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Hash password (`bcryptjs`), save User in MongoDB |
| `POST` | `/api/auth/login` | Verify password, sign JWT (`1h`), set `HttpOnly` cookie, save Redis session |
| `POST` | `/api/auth/logout` | Blacklist token in Redis, clear cookie |
| `GET` | `/api/auth/me` | Check Redis blacklist, verify JWT, return user profile |

---

### 2. Product Service (`:4002`) — MongoDB + Redis + Kafka
- **DB:** `shopstream_products` (`products` collection)
- **Redis Keys:** `products:all` (EX: 60), `product:<id>` (EX: 60)
- **Kafka Consumer:** Subscribes to `payment.completed` → decrements `stock` (`$inc`) & invalidates Redis cache

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Cache-Aside: Redis `products:all` → fallback MongoDB |
| `GET` | `/api/products/:id` | Fetch single product (called by UI & `order-service` via Sync REST) |
| `POST` | `/api/products` | Create product in MongoDB + invalidate Redis cache |
| `POST` | `/api/products/seed` | Insert sample products + invalidate Redis cache |

---

### 3. Order Service (`:4003`) — PostgreSQL + Sync REST + Kafka
- **DB:** `shopstream_orders` (`orders` table)
- **Sync REST Client:** Calls `GET http://localhost:4002/api/products/:id` before creating order
- **Kafka Producer:** Publishes `order.created`
- **Kafka Consumer:** Subscribes to `payment.completed` → `UPDATE orders SET status = 'PAID'`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/orders` | Verify stock & price via Sync REST, `INSERT` order (`PENDING`), publish `order.created` |
| `GET` | `/api/orders` | `SELECT * FROM orders ORDER BY created_at DESC` |

---

### 4. Payment Service (`:4004`) — PostgreSQL + Kafka
- **DB:** `shopstream_payments` (`payments` table)
- **Kafka Consumer:** Subscribes to `order.created` → `INSERT INTO payments` (`SUCCESS`)
- **Kafka Producer:** Publishes `payment.completed`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/payments` | `SELECT * FROM payments ORDER BY created_at DESC` |
| `GET` | `/api/payments/:orderId` | `SELECT * FROM payments WHERE order_id = $1` |

---

### 5. Notification Service (`:4005`) — MongoDB + Kafka
- **DB:** `shopstream_notifications` (`notifications` collection)
- **Kafka Consumer:** Subscribes to `['order.created', 'payment.completed']` → saves alert in MongoDB

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/notifications` | Fetch all notifications sorted newest first |
| `PATCH` | `/api/notifications/:id/read` | Mark notification as `read: true` |

---

## 4. End-to-End Order Data Flow (Sync + Async)

```mermaid
sequenceDiagram
    autonumber
    participant UI as React UI
    participant Order as Order Service (:4003)
    participant Product as Product Service (:4002)
    participant PG as PostgreSQL
    participant Kafka as Apache Kafka
    participant Payment as Payment Service (:4004)
    participant Notif as Notification Service (:4005)

    UI->>Order: POST /api/orders {userId, items}
    Order->>Product: Sync REST: GET /api/products/:id
    Product-->>Order: {price, stock}
    Order->>PG: INSERT INTO orders (status='PENDING')
    Order->>Kafka: Produce "order.created"
    Order-->>UI: 201 Created (PENDING)

    Kafka-->>Payment: Consume "order.created"
    Kafka-->>Notif: Consume "order.created" -> Save alert
    Payment->>PG: INSERT INTO payments (status='SUCCESS')
    Payment->>Kafka: Produce "payment.completed"

    Kafka-->>Order: Consume "payment.completed" -> UPDATE status='PAID'
    Kafka-->>Product: Consume "payment.completed" -> Stock -qty & Clear Redis
    Kafka-->>Notif: Consume "payment.completed" -> Save payment alert
```

---

## 5. Build & Deployment Checklist

### Backend & Gateway
- [x] Docker Compose Infra (MongoDB, PostgreSQL, Redis, Kafka, Kafka UI)
- [x] `auth-service` (`:4001`)
- [x] `product-service` (`:4002` — REST + Redis Cache-Aside; Kafka consumer pending)
- [x] `order-service` (`:4003` — Sync REST + PostgreSQL + Kafka Producer; Kafka consumer pending)
- [x] `payment-service` (`:4004` — PostgreSQL + Kafka Consumer & Producer)
- [ ] `notification-service` (`:4005`)
- [ ] `gateway` (`:4000`)

### Frontend (React + TypeScript + Redux Toolkit)
- [ ] Remove temporary `*TestPanel.tsx` test UI
- [ ] Redux Store + Slices (`authSlice`, `productSlice`, `cartSlice`, `orderSlice`, `notificationSlice`)
- [ ] Full E-Commerce UI (Navbar, Auth, Product Grid, Cart Drawer, Orders & Notifications)

### Docker & AWS CI/CD
- [ ] Multi-stage `Dockerfile` for each service + `frontend`
- [ ] **Stage A (EC2 + ECR + S3 + CloudFront + IAM + CloudWatch):** GitHub Actions CI/CD
- [ ] **Stage B (Serverless):** Migrate a service to **AWS Lambda + AWS API Gateway + SSM**
