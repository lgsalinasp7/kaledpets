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

## Ola 1 — MVP Core (PENDIENTE)

### Modulos por implementar (Fase 1)

| ID | Modulo | Agente | Estado | Prioridad |
|---|---|---|---|---|
| 1.1 | Dashboard | Dev | TODO | P0 |
| 1.2 | Mascotas (listado + ficha + modal nueva) | Dev | TODO | P0 |
| 1.3 | Visitas / Cotizador | Dev | TODO | P1 |
| 1.4 | Guarderia (check-in/out + espacios) | Dev | TODO | P1 |
| 1.5 | Agenda (calendario citas) | Dev | TODO | P1 |
| 1.6 | Recordatorios | Dev | TODO | P2 |
| 1.7 | Catalogo Admin (servicios + precios grooming) | Dev | TODO | P1 |
| 1.8 | Configuracion del Tenant | Dev | TODO | P2 |
| 1.9 | Panel Super Admin | Dev | TODO | P2 |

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
