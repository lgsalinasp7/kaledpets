# KaledPets — Prioridades y Backlog

> Fuente de verdad del scope. Solo PO actualiza este archivo.
> Ultima actualizacion: 2026-05-27 | Agente: PO

## Estado General

**Fase**: Pre-desarrollo — Sprint 0 iniciando
**Sprint actual**: Sprint 0 (infraestructura + setup)
**Proxima meta**: Scaffold Next.js 16 en `C:\KaledPets\` con git init + primer commit

## Contexto para agentes

- Repo Next.js vive en `C:\KaledPets\` directamente (carpeta raiz)
- Exports Visily disponibles para TODOS los modulos en `C:\KaledPets\visily\` — Dev los usa en Ola 1

---

## Ola 0 — Setup e Infraestructura (ACTIVO)

### P0 — Bloqueante

| ID | Tarea | Agente | Estado | Notas |
|---|---|---|---|---|
| 0.1 | Scaffold Next.js 16 + configurar CLAUDE.md + agentes | Dev | TODO | Base del proyecto |
| 0.2 | Crear proyecto en Neon + schema inicial Prisma | Dev/Infra | TODO | Control plane primero |
| 0.3 | Crear proyecto en Vercel + env vars | Infra | TODO | Vinculado a GitHub |
| 0.4 | Configurar autenticacion (JWT + httpOnly cookies) | Dev | TODO | Base seguridad |
| 0.5 | Middleware multi-tenant (subdominio → tenantId) | Dev | TODO | Core architecture |

### P1 — Alta prioridad

| ID | Tarea | Agente | Estado | Notas |
|---|---|---|---|---|
| 0.6 | Seed tenant demo + usuario admin | Dev | TODO | Para desarrollo local |
| 0.7 | Layout principal (sidebar + header) con brand #534AB7 | Dev | TODO | Shell de la app |
| 0.8 | Configurar Notion DBs para KaledPets | PO | TODO | Backlog + Bugs |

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

---

## Backlog Futuro (Fase 2)

- WhatsApp recordatorios (via API)
- Inventario productos (stock, ventas)
- Facturacion electronica DIAN
- App movil (React Native)
- Reportes analiticos por tenant
- Pasarela de pagos (Wompi / MercadoPago)
- Portal dueno mascota (ver historial)
