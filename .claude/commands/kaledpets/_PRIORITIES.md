# KaledPets — Prioridades y Backlog

> Fuente de verdad del scope. Solo PO actualiza este archivo.
> Ultima actualizacion: 2026-05-27 | Agente: PO

## Estado General

**Fase**: Sprint 0 en curso
**Sprint actual**: Sprint 0 (infraestructura + setup)
**Proxima meta**: Conectar Neon DB + ejecutar `prisma db push` (tarea 0.2)

## Contexto para agentes

- Repo Next.js vive en `C:\KaledPets\` directamente (carpeta raiz)
- Exports Visily disponibles para TODOS los modulos en `C:\KaledPets\visily\` — Dev los usa en Ola 1

---

## Ola 0 — Setup e Infraestructura (ACTIVO)

> Planes detallados en `C:\KaledPets\plan\` — ejecutar en orden con Codex.

### P0 — Bloqueante

| ID | Tarea | Agente | Plan | Estado |
|---|---|---|---|---|
| 0.1 | Scaffold Next.js 16 | Dev | `plan/01-scaffold-nextjs.md` | DONE |
| 0.2 | Neon + schema Prisma | Dev | `plan/02-neon-prisma.md` | IN-PROGRESS (schema listo, falta Neon + db push) |
| 0.3 | Vercel project setup | Infra | `plan/03-vercel-setup.md` | TODO |
| 0.4 | Auth JWT + httpOnly cookies | Dev | `plan/04-auth-jwt.md` | TODO |
| 0.5 | Middleware multi-tenant | Dev | `plan/05-middleware-multitenant.md` | TODO |

### P1 — Alta prioridad

| ID | Tarea | Agente | Plan | Estado |
|---|---|---|---|---|
| 0.6 | Seed demo tenant | Dev | `plan/06-seed-demo.md` | TODO |
| 0.7 | Layout shell (sidebar + header) | Dev | `plan/07-layout-shell.md` | TODO |
| 0.8 | Configurar Notion DBs | PO | — | DONE |

---

## Sistema de Trabajo con Estudiantes KaledAcademy

> Activado: 2026-06-13 | Luis hace infra completa, estudiantes implementan las vistas (Ola 1).

### Roles

| Rol | Responsabilidad |
|---|---|
| Luis (Tech Lead) | Infra: Vercel, Neon, Auth, Middleware, Seed, Layout shell. Reviewer y ÚNICO merger a develop/main. |
| Estudiante A | 3 módulos UI: Dashboard + Mascotas + Recordatorios |
| Estudiante B | 3 módulos UI: Visitas + Guardería + Configuración Tenant |
| Estudiante C | 3 módulos UI: Agenda + Catálogo Admin + Super Admin |

> **Nombres de estudiantes**: pendiente — Luis confirma antes de crear ramas y labels GitHub.

### Git Flow

```
main        (PROD — solo Luis mergea)
develop     (DEV  — solo Luis mergea)
└── dev/{nombre}/{tarea}   ← 1 rama por estudiante por módulo
```

### Pasos de infra que Luis completa antes de invitar estudiantes

| Paso | Tarea | Estado |
|---|---|---|
| I.1 | GitHub repo privado + ramas main/develop + branch protection | Pendiente |
| I.2 | 2 proyectos Vercel: kaledpets-prod (→main) + kaledpets-dev (→develop) | Pendiente |
| I.3 | 2 Neon DBs: kaledpets-prod + kaledpets-dev | Pendiente |
| I.4 | Env vars Vercel (DATABASE_URL, JWT_SECRET) en ambos proyectos | Pendiente |
| I.5 | Plan 02: prisma db push en ambas DBs | En progreso (schema listo) |
| I.6 | Plan 04: Auth JWT + httpOnly cookies | Pendiente |
| I.7 | Plan 05: Middleware multi-tenant | Pendiente |
| I.8 | Plan 06: Seed demo tenant | Pendiente |
| I.9 | Plan 07: Layout shell (sidebar + header) | Pendiente |
| I.10 | GitHub Projects board: columnas + labels + automatizaciones | Pendiente |
| I.11 | Invitar estudiantes al repo (GitHub collaborators, rol: Write) | Pendiente |
| I.12 | Crear ramas dev/{nombre}/{primer-modulo} + TASK.md por estudiante | Pendiente |

### Sistema TASK.md

Al crear una rama para estudiante: `cp .claude/templates/TASK.md .claude/TASK.md` → llenar → push.
El skill `/kaledpets:dev` detecta al estudiante del nombre de rama y carga este archivo automáticamente.

---

## Ola 1 — MVP Core (PENDIENTE)

### Modulos por implementar (Fase 1)

| ID | Modulo | Estudiante | Rama | Estado | Prioridad |
|---|---|---|---|---|---|
| 1.1 | Dashboard | [A] | dev/[A]/feat-dashboard | TODO | P0 |
| 1.2 | Mascotas (listado + ficha + modal nueva) | [A] | dev/[A]/feat-mascotas | TODO | P0 |
| 1.3 | Visitas / Cotizador | [B] | dev/[B]/feat-visitas | TODO | P1 |
| 1.4 | Guarderia (check-in/out + espacios) | [B] | dev/[B]/feat-guarderia | TODO | P1 |
| 1.5 | Agenda (calendario citas) | [C] | dev/[C]/feat-agenda | TODO | P1 |
| 1.6 | Recordatorios | [A] | dev/[A]/feat-recordatorios | TODO | P2 |
| 1.7 | Catalogo Admin (servicios + precios grooming) | [C] | dev/[C]/feat-catalogo | TODO | P1 |
| 1.8 | Configuracion del Tenant | [B] | dev/[B]/feat-configuracion | TODO | P2 |
| 1.9 | Panel Super Admin | [C] | dev/[C]/feat-super-admin | TODO | P2 |

> Nota: [A], [B], [C] = nombres reales pendientes de confirmar con Luis.

---

## Decisions de Producto Registradas

| Fecha | Decision | Razon |
|---|---|---|
| 2026-05-27 | Stack = mismo que appInstituto (Next.js 16 + React 19 + Prisma + Neon) | Mantener consistency, Luis ya conoce el stack |
| 2026-05-27 | Color primario `#534AB7` purple | Definido en spec Visily |
| 2026-05-27 | Guarderia: 4 tiers peso a $50K-$80K / 24h COP | Definido en spec Visily |
| 2026-05-27 | Grooming: multiplicadores por tamano (1x / 1.3x / 1.6x / 2.0x) | Definido en spec Visily |
| 2026-05-27 | Repo Next.js en `C:\KaledPets\` (raiz, no subcarpeta) | Decision Luis sesion PO |
| 2026-05-27 | Exports Visily en `C:\KaledPets\visily\` para todos los 9 modulos | Listos para usar en Ola 1 |
| 2026-05-27 | Schema Prisma v2: 9 enums + 15 modelos (4 control plane + 8 negocio Fase 1 + 3 Fase 2 stub) | Revisados todos los 11 exports Visily |
| 2026-05-27 | Precios guarderia en COP (no USD): $50K-$80K / 24h segun peso | Visily define COP, schema usa Int COP |
| 2026-05-27 | Visily export React > JPG para derivar schema (nombres exactos, tipos de input) | Confirmado en sesion PO |

---

## Backlog Futuro (Fase 2)

- WhatsApp recordatorios (via API)
- Inventario productos (stock, ventas)
- Facturacion electronica DIAN
- App movil (React Native)
- Reportes analiticos por tenant
- Pasarela de pagos (Wompi / MercadoPago)
- Portal dueno mascota (ver historial)
