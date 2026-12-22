# Sedap — Multi-Tenant Restaurant Admin Dashboard

Full-stack multi-tenant restaurant management SaaS built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Recharts**, **Auth.js v5**, **Prisma ORM + PostgreSQL**, and a standalone **Socket.IO** real-time chat service (`services/ws`).

## Features

- **Multi-Tenant Isolation & RBAC**: `SUPER_ADMIN`, `RESTAURANT_ADMIN`, `CASHIER`, `CHEF`, and `COURIER` roles strictly scoped by `restaurantId` from the authenticated session.
- **Dashboard & Analytics**: KPI cards (Total Orders, Delivered, Canceled, Revenue), 7-day revenue area chart, status breakdown donut chart, Light/Dark theme.
- **Order Management**: Status workflow (`PENDING -> CONFIRMED -> PREPARING -> READY -> ON_DELIVERY -> DELIVERED` or `CANCELLED`) with role-gated actions.
- **Menu Management**: Categories and dishes CRUD with price and live availability toggle.
- **Wallet & Payment Adapters**: Internal ledger automatically credited once an order transitions to `DELIVERED`, with `PaymentProvider` adapter boundaries ready for `PAYME`, `CLICK`, and `STRIPE`.
- **Calendar**: Reservations, scheduled orders, and kitchen/delivery events with `endsAt > startsAt` validation and `Asia/Tashkent` display.
- **Real-Time Chat**: `services/ws` Socket.IO microservice + REST persistence.

## Setup & Run

1. Copy `.env.example` to `.env` (already pre-configured for local Docker).
2. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
3. Install dependencies:
   ```bash
   npm install
   npm --prefix services/ws install
   ```
4. Run Prisma migrations and seed demo data:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```
5. Start the web app and WebSocket service:
   ```bash
   npm run dev
   npm run dev:ws
   ```

## Verification

- `npm test` — Vitest unit tests
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
- `npm run build` — Production build
