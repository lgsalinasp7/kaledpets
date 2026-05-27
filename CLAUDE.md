# Instrucciones para Claude Code — KaledPets

> Este archivo se carga automáticamente en CADA conversación. Mantenerlo conciso.

## Memoria central (obligatoria al iniciar)

1. **`C:\memory\GLOBAL.md`** — Identidad de Luis Salinas + reglas transversales
2. **`C:\memory\rules\`** — Detalle de cada regla transversal (git-flow, no-emojis, skills-sobre-lineas, mcp-cli-fallback)
3. **`C:\Users\User\.claude\projects\C--KaledPets\memory\MEMORY.md`** — Memoria especifica de KaledPets

## Sistema de agentes

Activado 2026-05-27. Agentes disponibles:

- `/kaledpets:po` — Product Owner (audita modulos, mantiene `_PRIORITIES.md`)
- `/kaledpets:dev` — Full Stack Dev (corrige bugs, escribe tests, branches por fix)
- `/kaledpets:qa` — QA sistematico (DB, APIs, UI, formularios, E2E)
- `/kaledpets:certy` — Certificacion 5 quality gates antes de produccion
- `/kaledpets:infra` — Infra y Seguridad (CI/CD, vulnerabilidades, optimizacion)
- `/kaledpets:project` — PM + Scrum + Legal + Contador (backlog cliente, contratos, cotizaciones COP, DIAN)

Configuracion de agentes en `.claude/commands/kaledpets/`:
- `_CONTEXT.md` — info del proyecto
- `_PRIORITIES.md` — fuente de verdad scope (PO actualiza)
- `_RULES_COMMON.md` — reglas transversales
- `_NOTION-CONFIG.md` — IDs de Notion
- `_LEGAL_COLOMBIA_2026.md` — referencia tributaria Colombia

## Stack

- **Next.js 16** (App Router + Turbopack) + **React 19** + **Prisma ORM** + **Neon PostgreSQL**
- **Tailwind CSS 4** + **shadcn/ui** + **Zod v4** + **Zustand 5**
- Multi-tenant SaaS (Colombia) con aislamiento por subdominio `{slug}.kaledpets.com`
- Auth: sesiones con httpOnly cookies, roles/permisos por tenant

## REGLAS OBLIGATORIAS DE CÓDIGO

### 1. Antes de escribir código

- **SIEMPRE leer el archivo** antes de editarlo (usar Read tool)
- **SIEMPRE seguir los patrones** del código existente en el archivo
- **SIEMPRE ejecutar `npm run build`** después de cambios significativos (>3 archivos o cambios de tipos)

### 2. TypeScript estricto

- **PROHIBIDO `any`** — usar tipos específicos de Prisma (`Prisma.InputJsonValue`, `Prisma.XWhereInput`) o `unknown` con type guards
- Si `any` es inevitable, agregar `// eslint-disable-next-line @typescript-eslint/no-explicit-any` con comentario
- Prisma JSON fields: usar double-cast `as unknown as TargetType`
- Context params en App Router: usar `context!.params` (non-null assertion)

### 3. React 19

- **PROHIBIDO `forwardRef`** — usar `ref` como prop regular con `ComponentProps<typeof X>`
- **PROHIBIDO `import * as React`** — importar solo lo necesario

### 4. Validación con Zod v4

- **PROHIBIDO `z.string().email()`** — usar `z.email()` (shorthand de Zod v4)
- Schemas en `src/modules/{modulo}/schemas/index.ts`

### 5. API Routes

- Respuestas: `{ success: boolean, data?, message?, error? }`
- Auth wrappers: `withTenantAuth`, `withTenantAuthAndCSRF`, `withPlatformAdmin`
- Logging estructurado: `logApiStart()`, `logApiSuccess()`, `logApiError()` desde `@/lib/api-logger`
- **PROHIBIDO `console.log`/`console.error` directo** en API routes
- Services server-side deben tener `import "server-only"` al inicio

### 6. Client-side

- **PROHIBIDO `fetch()` raw** en componentes client — usar `tenantFetch()` de `@/lib/tenant-fetch`
- `tenantFetch()` incluye automáticamente el header `x-tenant-slug`
- `next/dynamic` con `ssr: false` REQUIERE `'use client'` en el archivo

### 7. Base de datos

- Archivo: `prisma/schema.prisma`
- Después de cambios al schema: `npx prisma generate && npx prisma db push`
- NO modificar migraciones existentes

### 8. Seguridad

- NUNCA hardcodear secrets, API keys, o slugs de tenants
- NUNCA commitear archivos `.env`
- NUNCA exponer datos de otros tenants (validar siempre `tenantId`)

## Estructura de Módulos

```
src/modules/{nombre}/
├── components/    # React components
├── schemas/       # Zod validation schemas
├── services/      # Lógica de negocio (server-side, con "server-only")
├── types/         # TypeScript interfaces
└── hooks/         # Custom hooks (client-side)
```

## Formato de Imports (en orden)

```typescript
// 1. Server-only (si es service)
import "server-only";

// 2. React/Next
import { useState, useEffect } from "react";
import { NextResponse } from "next/server";

// 3. Librerías externas
import { z } from "zod";

// 4. Lib interno
import prisma from "@/lib/prisma";
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";

// 5. Módulos
import { MascotaService } from "@/modules/mascotas/services";

// 6. Types (import type)
import type { Mascota } from "@/modules/mascotas/types";
```

## Desarrollo Local

- Subdominio tenant: `{slug}.localhost:3000`
- Hosts file: `127.0.0.1 demo.localhost`

## Archivos de Referencia

| Archivo | Contenido |
|---------|-----------|
| `.claude/commands/kaledpets/_CONTEXT.md` | Contexto completo del producto |
| `.claude/commands/kaledpets/_PRIORITIES.md` | Backlog y estado actual |
| `prisma/schema.prisma` | Schema de base de datos |
