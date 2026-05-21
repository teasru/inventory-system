# QuickStock — Inventory & Order Management System

A full-stack inventory and order management system built with **Spring Boot + PostgreSQL** (backend) and **Angular 17 + Angular Material** (frontend). Features real-time WebSocket notifications for stock alerts and order updates.

---

## Features

- **Products** — CRUD with SKU, category, price, stock quantity, low-stock threshold
- **Orders** — Create orders with multi-item support, automatic stock deduction, status workflow
- **Live Alerts** — WebSocket (STOMP) broadcasts when stock drops below threshold or hits zero
- **Dashboard** — KPI cards, doughnut chart (orders by status), bar chart (top products)
- **Real-time order tracking** — order status updates push to all connected clients instantly

---

## Project Structure

```
inventory-system/
├── backend/       ← Spring Boot (Java 17, PostgreSQL, WebSocket)
└── frontend/      ← Angular 17 (Material UI, Chart.js, STOMP WebSocket)
```

---

## Running Locally

### Prerequisites
- Java 17+
- Maven 3.9+
- Node 18+ / npm
- PostgreSQL running locally

### 1. Set up PostgreSQL

```sql
CREATE DATABASE inventory;
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE inventory TO postgres;
```

### 2. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`

To use different DB credentials, edit `src/main/resources/application.properties` or set env vars:
```bash
export DB_USERNAME=youruser
export DB_PASSWORD=yourpassword
export DATABASE_URL=jdbc:postgresql://localhost:5432/inventory
```

### 3. Start the Frontend

```bash
cd frontend
npm install --legacy-peer-deps
ng serve
```

Frontend runs on `http://localhost:4200`

---

## Deploying to Production

### Backend → Railway

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Point to the `backend/` folder (or push the backend as its own repo)
3. Add a PostgreSQL plugin in Railway — it auto-sets `DATABASE_URL`
4. Railway detects the `Dockerfile` and builds automatically
5. Copy your Railway app URL (e.g. `https://quickstock-backend.up.railway.app`)

### Frontend → Vercel

1. Update `src/environments/environment.prod.ts`:
   ```typescript
   export const environment = {
     production: true,
     apiUrl: 'https://YOUR-RAILWAY-APP.up.railway.app/api',
     wsUrl: 'https://YOUR-RAILWAY-APP.up.railway.app'
   };
   ```
2. Push frontend to GitHub
3. Go to [vercel.com](https://vercel.com) → New Project → Import repo
4. Vercel auto-detects settings from `vercel.json`
5. Deploy!

---

## API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products/{id}` | Get product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| GET | `/api/products/low-stock` | Get low-stock products |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| GET | `/api/orders/{id}` | Get order |
| POST | `/api/orders` | Create order |
| PATCH | `/api/orders/{id}/status` | Update status |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary` | Dashboard KPIs + charts data |

### WebSocket Topics
| Topic | Payload | Triggered when |
|-------|---------|----------------|
| `/topic/alerts` | `StockAlertDTO` | Stock drops below threshold |
| `/topic/orders` | `OrderDTO` | Order created or status updated |

---

## Order Status Flow

```
PENDING → PROCESSING → SHIPPED → DELIVERED
    ↓           ↓
CANCELLED   CANCELLED
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, Spring Data JPA, Spring WebSocket (STOMP) |
| Database | PostgreSQL |
| Frontend | Angular 17, Angular Material, ng2-charts, Chart.js |
| Real-time | STOMP over SockJS |
| Deployment | Railway (backend), Vercel (frontend) |
