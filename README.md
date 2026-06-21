# RetailFlow — Inventory & Sales Management System

A production-quality full-stack inventory and sales management platform built for retail businesses. Designed as a portfolio project demonstrating modern web development practices for business software roles.

![Next.js](https://img.shields.io/badge/Next.js-15+-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)

## Features

### Authentication & Authorization
- Secure credential-based login with NextAuth.js
- Role-based access control: **Admin**, **Manager**, **Employee**
- Protected routes via middleware
- Audit logging for login events

### Dashboard
- Total products, sales, and revenue statistics
- Monthly sales chart (Recharts)
- Low stock alerts with per-product thresholds
- Recent transactions table

### Inventory Management
- Full CRUD for products (role-gated)
- SKU management with uniqueness validation
- Category filtering and search
- Quantity tracking with low-stock badges
- Category creation (Admin/Manager)

### Sales Module
- Record multi-item sales with cart interface
- Automatic stock reduction on sale completion
- Sales history with detail views
- Revenue calculation with transactional integrity

### Reporting
- Sales and inventory summary statistics
- CSV export for sales and inventory
- Date range filtering on exports

### UI/UX
- Modern responsive dashboard layout
- Dark mode with persistent preference
- Loading states and skeleton components
- Toast notifications (Sonner)
- Professional business aesthetic

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Auth | NextAuth.js v5 |
| Charts | Recharts |
| Validation | Zod |
| UI | Radix UI primitives + custom components |

## Project Structure

```
inventory-sales-system/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data script
├── src/
│   ├── actions/               # Server actions
│   │   ├── dashboard.ts
│   │   ├── products.ts
│   │   └── sales.ts
│   ├── app/
│   │   ├── (auth)/login/      # Login page
│   │   ├── (dashboard)/       # Protected app routes
│   │   │   ├── dashboard/
│   │   │   ├── inventory/
│   │   │   ├── sales/
│   │   │   └── reports/
│   │   └── api/
│   │       ├── auth/[...nextauth]/
│   │       └── export/        # CSV export endpoints
│   ├── components/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── inventory/
│   │   ├── layout/
│   │   ├── providers/
│   │   ├── reports/
│   │   ├── sales/
│   │   └── ui/                # Reusable UI primitives
│   ├── generated/prisma/      # Generated Prisma client
│   ├── lib/
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── db.ts              # Prisma client singleton
│   │   ├── permissions.ts     # Role-based permissions
│   │   ├── utils.ts
│   │   └── validations/       # Zod schemas
│   ├── middleware.ts          # Route protection
│   └── types/
├── .env.example
├── prisma.config.ts
└── README.md
```

## Database Schema

### Models

| Model | Description |
|-------|-------------|
| **User** | Staff accounts with role (ADMIN, MANAGER, EMPLOYEE) |
| **Category** | Product categories |
| **Product** | Inventory items with SKU, price, cost, quantity, low-stock threshold |
| **Sale** | Sales transactions with unique sale numbers |
| **SaleItem** | Line items linking sales to products |
| **AuditLog** | Activity trail (CREATE, UPDATE, DELETE, SALE, LOGIN) |

See [`prisma/schema.prisma`](prisma/schema.prisma) for the full schema definition.

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+ (local or hosted)
- npm

### 1. Clone and install

```bash
git clone <your-repo-url>
cd inventory-sales-system
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/inventory_sales?schema=public"
AUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a secure `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Set up the database

```bash
# Create the database (if using local PostgreSQL)
createdb inventory_sales

# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@retailflow.com | admin123 |
| Manager | manager@retailflow.com | manager123 |
| Employee | employee@retailflow.com | employee123 |

### Role Permissions

| Feature | Admin | Manager | Employee |
|---------|-------|---------|----------|
| View dashboard | ✅ | ✅ | ✅ |
| View inventory | ✅ | ✅ | ✅ |
| Create/edit products | ✅ | ✅ | ❌ |
| Delete products | ✅ | ❌ | ❌ |
| Manage categories | ✅ | ✅ | ❌ |
| Record sales | ✅ | ✅ | ✅ |
| View reports | ✅ | ✅ | ❌ |
| Export CSV | ✅ | ✅ | ❌ |

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Run migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |

## Deployment

### Vercel (Recommended)

1. Push your repository to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` — your production PostgreSQL connection string
   - `AUTH_SECRET` — secure random string
   - `NEXTAUTH_URL` — your production URL (e.g. `https://your-app.vercel.app`)
4. Deploy

### Database Hosting Options

- **[Neon](https://neon.tech)** — Serverless PostgreSQL (free tier available)
- **[Supabase](https://supabase.com)** — PostgreSQL with dashboard
- **[Railway](https://railway.app)** — Simple PostgreSQL provisioning
- **[Vercel Postgres](https://vercel.com/storage/postgres)** — Integrated with Vercel

### Post-Deploy Steps

After deploying, run migrations and seed against your production database:

```bash
DATABASE_URL="your-production-url" npm run db:push
DATABASE_URL="your-production-url" npm run db:seed
```

Or use Prisma Migrate for production:

```bash
npm run db:migrate
```

### Docker (Optional)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

Add to `next.config.ts`:

```typescript
const nextConfig = {
  output: "standalone",
};
```

## Architecture Highlights

- **Server Actions** for mutations (products, sales, categories) with Zod validation
- **API Routes** for CSV exports and NextAuth handlers
- **Prisma transactions** for atomic sale + stock updates
- **Middleware** for authentication gate on all protected routes
- **Audit logging** for compliance and traceability
- **Type-safe** end-to-end with TypeScript and Zod

## License

MIT — free to use for portfolio and learning purposes.
