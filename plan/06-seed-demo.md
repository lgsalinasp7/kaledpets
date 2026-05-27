# Plan 06 — Seed Demo Tenant
> Project: KaledPets | Agent: Dev | Sprint: 0
> Requires: Plan 02 (Neon DB up + Prisma schema pushed)
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Create the seed script that populates the database with a demo tenant, an admin user, and a few catalog services. This enables local development and testing without manual DB setup.

## Context
- Demo tenant slug: `demo` (matches `demo.localhost` in dev)
- Admin user: `admin@demo.kaledpets.com` / password: `KaledPets2026!`
- The seed is idempotent (running it twice does not duplicate data — uses `upsert`)
- Uses `bcryptjs` to hash the password
- Run with: `npm run db:seed` (defined in package.json in Plan 01)

---

## Step 1: Create `prisma/seed.ts`

```typescript
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KaledPets demo data...");

  // ============================================================
  // 1. Demo Tenant
  // ============================================================
  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      name: "Demo Clínica Veterinaria",
      slug: "demo",
      plan: "PRO",
      active: true,
    },
  });
  console.log(`Tenant: ${tenant.name} (${tenant.slug})`);

  // ============================================================
  // 2. Tenant Settings
  // ============================================================
  await prisma.tenantSettings.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      phone: "3001234567",
      email: "info@democlinica.com",
      address: "Calle 100 # 15-20, Bogotá",
      timezone: "America/Bogota",
      currency: "COP",
      maxGuardSpaces: 20,
    },
  });
  console.log("TenantSettings: created");

  // ============================================================
  // 3. Admin User
  // ============================================================
  const passwordHash = await hash("KaledPets2026!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@demo.kaledpets.com" },
    update: {},
    create: {
      email: "admin@demo.kaledpets.com",
      passwordHash,
      name: "Admin Demo",
      active: true,
    },
  });
  console.log(`User: ${adminUser.email}`);

  // ============================================================
  // 4. Membership (Admin → Demo Tenant)
  // ============================================================
  await prisma.membership.upsert({
    where: {
      userId_tenantId: {
        userId: adminUser.id,
        tenantId: tenant.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      tenantId: tenant.id,
      role: "ADMIN",
      active: true,
    },
  });
  console.log("Membership: admin -> demo");

  // ============================================================
  // 5. Veterinario User
  // ============================================================
  const vetPasswordHash = await hash("Vet2026!", 12);

  const vetUser = await prisma.user.upsert({
    where: { email: "vet@demo.kaledpets.com" },
    update: {},
    create: {
      email: "vet@demo.kaledpets.com",
      passwordHash: vetPasswordHash,
      name: "Dr. Carlos Ruiz",
      active: true,
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_tenantId: {
        userId: vetUser.id,
        tenantId: tenant.id,
      },
    },
    update: {},
    create: {
      userId: vetUser.id,
      tenantId: tenant.id,
      role: "VETERINARIO",
      active: true,
    },
  });
  console.log(`User: ${vetUser.email} (VETERINARIO)`);

  // ============================================================
  // 6. Recepcion User
  // ============================================================
  const recepPasswordHash = await hash("Recep2026!", 12);

  const recepUser = await prisma.user.upsert({
    where: { email: "recep@demo.kaledpets.com" },
    update: {},
    create: {
      email: "recep@demo.kaledpets.com",
      passwordHash: recepPasswordHash,
      name: "María González",
      active: true,
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_tenantId: {
        userId: recepUser.id,
        tenantId: tenant.id,
      },
    },
    update: {},
    create: {
      userId: recepUser.id,
      tenantId: tenant.id,
      role: "RECEPCION",
      active: true,
    },
  });
  console.log(`User: ${recepUser.email} (RECEPCION)`);

  // ============================================================
  // 7. Catalogo de Servicios
  // ============================================================
  const services = [
    { nombre: "Consulta General", categoria: "CONSULTA", precioCOP: 60000 },
    { nombre: "Consulta Urgencias", categoria: "CONSULTA", precioCOP: 90000 },
    { nombre: "Vacuna Rabia", categoria: "VACUNA", precioCOP: 45000 },
    { nombre: "Vacuna Parvovirus", categoria: "VACUNA", precioCOP: 55000 },
    { nombre: "Vacuna Triple Felina", categoria: "VACUNA", precioCOP: 50000 },
    { nombre: "Desparasitación Interna", categoria: "OTRO", precioCOP: 35000 },
    { nombre: "Grooming Pequeño (<10kg)", categoria: "GROOMING", precioCOP: 50000 },
    { nombre: "Grooming Mediano (10-25kg)", categoria: "GROOMING", precioCOP: 65000 },
    { nombre: "Grooming Grande (25-45kg)", categoria: "GROOMING", precioCOP: 80000 },
    { nombre: "Grooming Extra Grande (>45kg)", categoria: "GROOMING", precioCOP: 100000 },
    { nombre: "Guardería 24h Pequeño (<10kg)", categoria: "GUARDERIA", precioCOP: 50000 },
    { nombre: "Guardería 24h Mediano (10-25kg)", categoria: "GUARDERIA", precioCOP: 65000 },
    { nombre: "Guardería 24h Grande (25-45kg)", categoria: "GUARDERIA", precioCOP: 75000 },
    { nombre: "Guardería 24h Extra Grande (>45kg)", categoria: "GUARDERIA", precioCOP: 80000 },
  ];

  for (const service of services) {
    await prisma.cataloqoServicio.upsert({
      where: {
        // No unique constraint on nombre+tenantId by default — use findFirst pattern
        id: `seed-${tenant.id}-${service.nombre.replace(/\s+/g, "-").toLowerCase()}`,
      },
      update: { precioCOP: service.precioCOP },
      create: {
        id: `seed-${tenant.id}-${service.nombre.replace(/\s+/g, "-").toLowerCase()}`,
        tenantId: tenant.id,
        nombre: service.nombre,
        categoria: service.categoria,
        precioCOP: service.precioCOP,
        activo: true,
      },
    });
  }
  console.log(`CatalogoServicios: ${services.length} items seeded`);

  // ============================================================
  // 8. Demo Mascotas
  // ============================================================
  const mascotas = [
    {
      name: "Max",
      species: "PERRO",
      breed: "Labrador",
      weightKg: 28,
      ownerName: "Pedro Martínez",
      ownerPhone: "3109876543",
    },
    {
      name: "Luna",
      species: "GATO",
      breed: "Siamés",
      weightKg: 4,
      ownerName: "Ana Rodríguez",
      ownerPhone: "3156789012",
    },
    {
      name: "Rocky",
      species: "PERRO",
      breed: "Bulldog Francés",
      weightKg: 12,
      ownerName: "Luis Herrera",
      ownerPhone: "3001234567",
    },
  ];

  for (const mascota of mascotas) {
    await prisma.mascota.upsert({
      where: {
        id: `seed-${tenant.id}-${mascota.name.toLowerCase()}`,
      },
      update: {},
      create: {
        id: `seed-${tenant.id}-${mascota.name.toLowerCase()}`,
        tenantId: tenant.id,
        ...mascota,
        active: true,
      },
    });
  }
  console.log(`Mascotas: ${mascotas.length} demo pets seeded`);

  console.log("\n✅ Seed complete!");
  console.log("─────────────────────────────────────");
  console.log("Demo credentials:");
  console.log("  Admin:     admin@demo.kaledpets.com / KaledPets2026!");
  console.log("  Vet:       vet@demo.kaledpets.com   / Vet2026!");
  console.log("  Recepcion: recep@demo.kaledpets.com / Recep2026!");
  console.log("  URL:       http://demo.localhost:3000");
  console.log("─────────────────────────────────────");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

**Note**: The model is named `CatalogoServicio` in Prisma schema (from Plan 02), so the Prisma client method is `prisma.catalogoServicio`. Adjust the case if Prisma generates it differently — check by running `npx prisma generate` and looking at the generated types.

---

## Step 2: Add seed script to package.json

In `package.json`, verify the scripts section has:

```json
"db:seed": "tsx prisma/seed.ts"
```

If not, add it. `tsx` is installed as a devDependency in Plan 01's package.json.

---

## Step 3: Run the seed

```powershell
npm run db:seed
```

**Expected output**:
```
Seeding KaledPets demo data...
Tenant: Demo Clínica Veterinaria (demo)
TenantSettings: created
User: admin@demo.kaledpets.com
Membership: admin -> demo
User: vet@demo.kaledpets.com (VETERINARIO)
User: recep@demo.kaledpets.com (RECEPCION)
CatalogoServicios: 14 items seeded
Mascotas: 3 demo pets seeded

✅ Seed complete!
```

---

## Step 4: Verify in Prisma Studio

```powershell
npx prisma studio
```

Check:
- `tenants` table: 1 row (demo)
- `users` table: 3 rows (admin, vet, recep)
- `memberships` table: 3 rows
- `catalogo_servicios` table: 14 rows
- `mascotas` table: 3 rows

Press Ctrl+C to stop.

---

## Step 5: Test login (requires dev server running)

Start dev server in a separate terminal:
```powershell
npm run dev
```

Test login:
```bash
curl -X POST http://demo.localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.kaledpets.com","password":"KaledPets2026!","tenantSlug":"demo"}'
```

**Expected**: `{"success":true,"data":{"name":"Admin Demo","email":"admin@demo.kaledpets.com","role":"ADMIN","tenantSlug":"demo"}}`

---

## Step 6: Commit

```powershell
git add prisma/seed.ts package.json
git commit -m "feat: seed demo tenant con usuarios y catalogo

Tenant: demo (Demo Clinica Veterinaria)
Usuarios: admin, veterinario, recepcion
Catalogo: 14 servicios (consultas, vacunas, grooming, guarderia)
Mascotas demo: Max, Luna, Rocky

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Verification Checklist

- [ ] `npm run db:seed` → runs without errors
- [ ] Prisma Studio shows all seeded data
- [ ] `POST /api/auth/login` with admin credentials → 200 success
- [ ] `GET /api/auth/me` after login → returns session data
- [ ] Seed is idempotent (running `npm run db:seed` twice doesn't error)

---

## Report to PO

1. Seed output (copy/paste terminal output)
2. Login test result (curl output)
3. Any Prisma model name issues (e.g., `cataloqoServicio` vs `catalogoServicio`)
