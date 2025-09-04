# Nova811 – Mini MVP (Next.js + NestJS + MongoDB)

A small system to manage **811 tickets** with authentication, expiration, renewals, and alerts.

---

## 🔧 Tech Stack
- **Backend:** NestJS, MongoDB (Mongoose), JWT Auth, Role-based access
- **Frontend:** Next.js (App Router)
- **Scheduler:** Nest Schedule (`@nestjs/schedule`) for expiration checks
- **Database:** MongoDB (via Docker Compose)

---

## ✨ Features
- **Login & Roles**
  - Admins can see all tickets
  - Contractors only see their own
- **Tickets**
  - Create, view, update, close
  - Each ticket has: number, org, status, created date, expiration date, location, notes
  - Renew → extend expiration by +15 days and log the renewal
- **Expiration & Alerts**
  - Scheduled check (hourly):
    - Warn if a ticket will expire in <48h
    - Mark expired tickets automatically
  - Alerts logged in DB + console
- **Mock Import**
  - JSON file `server/sample_tickets.json`
  - Admin-only “Import Tickets” button in UI

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+
- Docker (for MongoDB)  
- Free ports: `3000` (frontend), `4000` (backend), `27017` (Mongo)

---

### 2. Start MongoDB
```bash
docker-compose up -d
```
MongoDB will be available at `mongodb://127.0.0.1:27017/nova811`.

---

### 3. Install dependencies

```bash
npm run install:all
```

---

### 4. Configure environment

Copy the example env file:

```bash
cp server/.env.example server/.env
```

Default contents:

```
MONGO_URI=mongodb://127.0.0.1:27017/nova811
JWT_SECRET=supersecret
PORT=4000
```

> If you enabled MongoDB authentication in `docker-compose.yml`, update the `MONGO_URI`, e.g.:
> `MONGO_URI=mongodb://root:rootpassword@127.0.0.1:27017/nova811?authSource=admin`

---

### 5. Seed default users

Run the seeder script to insert default accounts:

```bash
npm run seed --workspace server
```

You should see:

```
Seeded user: admin@nova811.test (admin)
Seeded user: contractor@nova811.test (contractor)
```

🔑 **Login credentials:**

* Admin → `admin@nova811.test / admin123`
* Contractor → `contractor@nova811.test / contractor123`

---

### 6. Run the whole project

```bash
npm run dev
```

* Frontend (Next.js): [http://localhost:3000](http://localhost:3000)
* Backend (NestJS): [http://localhost:4000](http://localhost:4000)

> The Next.js frontend proxies `/api/*` → Nest backend automatically.

---

## 🖥️ Using the App

1. **Login** → [http://localhost:3000/login](http://localhost:3000/login)
   Use the seeded credentials.

2. **Tickets Page**

   * New Ticket (all users)
   * Renew (extend expiration +15 days)
   * Close (set status to `Closed`)
   * Import Tickets (admin only, loads `sample_tickets.json`)

3. **Expiration & Alerts**

   * Hourly job:

     * Marks expired tickets
     * Logs warnings for tickets expiring in <48h
   * Alerts appear in console + stored in DB (`alerts` collection)

---

## 📚 API Overview

* `POST /auth/login` → `{ token, user }`
* `GET /auth/me`
* `GET /tickets` (role-filtered)
* `GET /tickets/:id`
* `POST /tickets`
* `PUT /tickets/:id`
* `PATCH /tickets/:id/close`
* `PATCH /tickets/:id/renew`
* `POST /tickets/import` (admin only)

---

## 📝 Workflow Summary

1. `docker-compose up -d` → start MongoDB
2. `npm run install:all` → install dependencies
3. `cp server/.env.example server/.env` → configure environment
4. `npm run seed --workspace server` → add default users
5. `npm run dev` → start frontend + backend
6. Visit [http://localhost:3000](http://localhost:3000) → login and test 🎉

