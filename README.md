# Products & Users Server

This repository contains a TypeScript Express server that manages users and products, with payments handled by Stripe and PostgreSQL for persistence (Prisma ORM).

Features
- JWT authentication with roles (user/admin)
- User endpoints: sign up, login, add/remove payment methods, view orders
- Product endpoints: list products
- Admin endpoints: create/update/delete product, sales report
- Stripe integration (PaymentIntents)
- Docker and docker-compose for local development

Getting started (local)
1. Copy `.env.example` to `.env` and fill values (DATABASE_URL, JWT_SECRET, STRIPE_SECRET).
2. Install dependencies: `npm install`
3. Generate Prisma client: `npm run prisma:generate`
4. Run migrations: `npm run prisma:migrate` (this will create tables)
5. Start dev server: `npm run dev`

Docker (recommended)
1. Copy `.env.example` to `.env` and edit if needed.
2. Start services: `docker-compose up --build`
3. The app will be available on port 4000.

Notes
- The Postman collection is included as `postman_collection.json`.
- Use environment variables for secrets. Do not commit .env in real projects.
