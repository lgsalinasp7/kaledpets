# Tarea: [TITULO DE LA TAREA]

> Template: Luis llena este archivo al crear la rama del estudiante.
> Path: .claude/TASK.md (en la raiz del repo, rama del estudiante)

**Estudiante**: [Nombre completo]
**Módulo**: [Nombre del módulo Ola 1]
**Issue GitHub**: #[numero]
**Rama**: dev/[nombre]/[slug-tarea]
**PR destino**: develop
**Fecha asignacion**: [YYYY-MM-DD]
**Visily export**: `visily/[nombre-export]/` (referencia de diseño)

---

## Contexto

[1-3 oraciones explicando QUÉ es este módulo y PARA QUÉ sirve en KaledPets]

---

## Qué debes implementar

[Lista numerada de lo que hay que hacer, en orden]

1. 
2. 
3. 

---

## Archivos que PUEDES crear o modificar

```
src/modules/[modulo]/
├── components/     # Componentes React del módulo
├── schemas/        # Zod schemas
├── types/          # TypeScript interfaces
└── hooks/          # Custom hooks (client-side)

src/app/(tenant)/[ruta-del-modulo]/
├── page.tsx        # Página principal
└── [sub-ruta]/page.tsx

src/app/api/[ruta-api]/route.ts  # Si el módulo necesita API propia
```

---

## Archivos que NO debes tocar

```
prisma/schema.prisma        # Solo Luis modifica el schema
src/lib/                    # Lib compartido — no tocar
src/middleware.ts            # No tocar
src/app/api/auth/           # No tocar
src/app/(auth)/             # No tocar
CLAUDE.md, package.json, next.config.ts, tsconfig.json
```

---

## Reglas obligatorias

1. PROHIBIDO `any` — usar tipos específicos o `unknown` con type guard
2. PROHIBIDO `forwardRef` — React 19: ref como prop regular
3. PROHIBIDO `import * as React` — importar solo lo necesario
4. PROHIBIDO `fetch()` raw — usar `tenantFetch()` de `@/lib/tenant-fetch`
5. PROHIBIDO `console.log/error` en API routes — usar `logApiStart/Success/Error`
6. API responses: `{ success: boolean, data?, message?, error? }`
7. Services server-side: `import "server-only"` al inicio
8. Zod v4: `z.email()` (no `z.string().email()`)
9. `npm run build` debe pasar con 0 errores antes del PR

---

## Criterios de aceptacion

- [ ] [Criterio 1]
- [ ] [Criterio 2]
- [ ] [Criterio 3]
- [ ] `npm run build` → 0 errores
- [ ] Sin `console.log` en código de producción
- [ ] Todos los archivos modificados dentro del scope permitido

---

## Recursos

- **Diseño**: `visily/[export-name]/` — exportación React de Visily con el diseño exacto
- **Schema DB**: `prisma/schema.prisma` — modelos disponibles
- **Auth wrapper**: `src/lib/auth.ts` — `withTenantAuth` para proteger APIs
- **Lib fetch**: `src/lib/tenant-fetch.ts` — usar en componentes client
- **Logger**: `src/lib/api-logger.ts` — para API routes

---

## Al terminar: cómo crear el PR

```bash
# Verifica que el build pasa
npm run build

# Abre el PR
gh pr create \
  --base develop \
  --title "feat([modulo]): [descripcion corta]" \
  --body "Closes #[issue-number]

## Qué hice
- [punto 1]
- [punto 2]

## Checklist
- [ ] Build pasa (npm run build)
- [ ] Sin any ni console.log
- [ ] Criterios de aceptacion cumplidos
- [ ] Probé el flujo completo en localhost"
```
