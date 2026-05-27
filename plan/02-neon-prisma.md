# Plan 02 — Neon + Prisma Schema (Control Plane)
> Project: KaledPets | Agent: Dev | Sprint: 0
> Requires: Plan 01 complete (scaffold + git init done)
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Create the Neon PostgreSQL project, define the control plane Prisma schema (Tenant, User, Membership, TenantSettings), generate the client, and push the schema to the database.

## Context
- **Control Plane**: global tables that all tenants share (Tenant, User, Membership)
- **Business models** (Mascota, Visita, etc.) are added in Ola 1 per module
- Neon is a serverless Postgres — connection string has `?sslmode=require`
- After this plan: DB tables exist in Neon, `npx prisma studio` shows them

---

## Step 1: Create Neon project

### Option A — Using Neon MCP (if running Claude Code with Neon MCP)

The Claude Code session may have access to the Neon MCP server. If so, run:
```
Use mcp__Neon__create_project to create a project named "kaledpets"
Then use mcp__Neon__get_connection_string to get the DATABASE_URL
```

### Option B — Manual (Neon dashboard)

1. Go to https://console.neon.tech
2. Click "New Project"
3. Project name: `kaledpets`
4. Region: `AWS us-east-1` (or closest to Colombia)
5. Postgres version: 16
6. Click "Create Project"
7. Copy the connection string — it looks like:
   ```
   postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

---

## Step 2: Set DATABASE_URL

Create or update `C:\KaledPets\.env.local`:

```
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
JWT_SECRET=kaledpets-dev-secret-change-in-production-32chars
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Also update `C:\KaledPets\.env` (created by `prisma init` in Plan 01):

```
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
```

**Important**: Both `.env` and `.env.local` are gitignored. Never commit them.

---

## Step 3: Write the Prisma schema

Replace the entire content of `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DATABASE_URL")
}

// ============================================================
// CONTROL PLANE — global tables (all tenants)
// ============================================================

model Tenant {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  plan        String   @default("FREE") // FREE, STARTER, PRO
  active      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  memberships Membership[]
  settings    TenantSettings?

  @@map("tenants")
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  active       Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  memberships  Membership[]

  @@map("users")
}

model Membership {
  id        String   @id @default(cuid())
  userId    String
  tenantId  String
  role      String   // ADMIN, RECEPCION, VETERINARIO, GROOMER
  active    Boolean  @default(true)
  createdAt DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@unique([userId, tenantId])
  @@index([tenantId])
  @@map("memberships")
}

model TenantSettings {
  id             String   @id @default(cuid())
  tenantId       String   @unique
  logoUrl        String?
  address        String?
  phone          String?
  email          String?
  timezone       String   @default("America/Bogota")
  currency       String   @default("COP")
  maxGuardSpaces Int      @default(20)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@map("tenant_settings")
}

// ============================================================
// BUSINESS MODELS — tenant-scoped (all have tenantId index)
// These models are added in Ola 1 per module.
// Placeholder added here to avoid schema drift.
// ============================================================

model Mascota {
  id          String    @id @default(cuid())
  tenantId    String
  name        String
  species     String    // PERRO, GATO, AVE, CONEJO, OTRO
  breed       String?
  weightKg    Float?
  birthDate   DateTime?
  photoUrl    String?
  ownerName   String?
  ownerPhone  String?
  ownerEmail  String?
  notes       String?
  active      Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  visitas       Visita[]
  guarderia     GuarderiaStay[]
  recordatorios Recordatorio[]
  agenda        Agenda[]

  @@index([tenantId])
  @@index([tenantId, name])
  @@map("mascotas")
}

model Visita {
  id            String   @id @default(cuid())
  tenantId      String
  mascotaId     String
  veterinarioId String?  // userId of the vet
  fecha         DateTime
  motivo        String
  diagnostico   String?
  tratamiento   String?
  peso          Float?
  temperatura   Float?
  notas         String?
  totalCOP      Int?     // total cost in COP cents
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  mascota Mascota @relation(fields: [mascotaId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@index([mascotaId])
  @@map("visitas")
}

model GuarderiaStay {
  id         String    @id @default(cuid())
  tenantId   String
  mascotaId  String
  checkIn    DateTime
  checkOut   DateTime?
  espacioNum Int?
  totalCOP   Int?
  notas      String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  mascota Mascota @relation(fields: [mascotaId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@index([tenantId, checkIn])
  @@map("guarderia_stays")
}

model Agenda {
  id            String   @id @default(cuid())
  tenantId      String
  mascotaId     String?
  asignadoId    String?  // userId of vet or groomer
  titulo        String
  tipo          String   // CONSULTA, GROOMING, VACUNA, OTRO
  inicio        DateTime
  fin           DateTime
  estado        String   @default("PENDIENTE") // PENDIENTE, CONFIRMADO, CANCELADO, COMPLETADO
  notas         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  mascota Mascota? @relation(fields: [mascotaId], references: [id])

  @@index([tenantId])
  @@index([tenantId, inicio])
  @@map("agenda")
}

model Recordatorio {
  id         String    @id @default(cuid())
  tenantId   String
  mascotaId  String
  tipo       String    // VACUNA, DESPARASITACION, VISITA, GROOMING, OTRO
  titulo     String
  fechaProg  DateTime
  enviado    Boolean   @default(false)
  notas      String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  mascota Mascota @relation(fields: [mascotaId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@index([tenantId, fechaProg])
  @@map("recordatorios")
}

model CatalogoServicio {
  id          String   @id @default(cuid())
  tenantId    String
  nombre      String
  descripcion String?
  categoria   String   // CONSULTA, VACUNA, GROOMING, GUARDERIA, OTRO
  precioCOP   Int      // price in COP (not cents, full pesos)
  activo      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([tenantId])
  @@map("catalogo_servicios")
}
```

---

## Step 4: Generate Prisma client

```powershell
npx prisma generate
```

**Expected**: "Generated Prisma Client" message. This creates `node_modules/@prisma/client`.

---

## Step 5: Push schema to Neon

```powershell
npx prisma db push
```

**Expected**: "Your database is now in sync with your Prisma schema."

If you see SSL errors: make sure `?sslmode=require` is in the DATABASE_URL.

---

## Step 6: Verify in Neon dashboard (optional but recommended)

Go to the Neon console → Tables. You should see:
- `tenants`
- `users`
- `memberships`
- `tenant_settings`
- `mascotas`
- `visitas`
- `guarderia_stays`
- `agenda`
- `recordatorios`
- `catalogo_servicios`

---

## Step 7: Verify prisma studio works

```powershell
npx prisma studio
```

Opens at `http://localhost:5555`. All tables should appear empty.
Press Ctrl+C to stop.

---

## Step 8: Run build verification

```powershell
npm run build
```

**Expected**: 0 errors. Prisma client should be properly generated.

---

## Step 9: Commit

```powershell
git add prisma/schema.prisma .env.example
git commit -m "feat: schema Prisma control plane + modelos negocio base

Tablas control plane: tenants, users, memberships, tenant_settings
Tablas negocio: mascotas, visitas, guarderia_stays, agenda, recordatorios, catalogo_servicios
Indices: tenantId en todas las tablas de negocio

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

**Note**: Do NOT `git add .env` or `.env.local` — these are gitignored.

---

## Verification Checklist

- [ ] Neon project created and accessible
- [ ] `DATABASE_URL` set in `.env` and `.env.local`
- [ ] `npx prisma generate` → success
- [ ] `npx prisma db push` → "in sync"
- [ ] Neon dashboard shows 10 tables
- [ ] `npm run build` → 0 errors
- [ ] `.env` NOT committed (check: `git status`)

---

## Report to PO

1. Neon project name and region
2. `npx prisma db push` result
3. List of tables created
4. `npm run build` result
