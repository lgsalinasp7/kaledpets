# KaledPets — Reglas Comunes para Todos los Agentes

> Fuente unica de reglas transversales. Todo agente (PO, Dev, QA, Infra, Certy, Project) las aplica.
> Referenciado desde cada archivo de rol.

## 1. Sincronia obligatoria al iniciar

1. Leer `_PRIORITIES.md` **primero**. Es la fuente de verdad del estado actual.
2. Consultar Cerebro Notion (`3480ac29-4a64-8081-91b2-000bdf20de77`) filtrando por tu rol + `Proyecto = KaledPets` + `Activo = true`.
3. Si Notion falla, trabajar con `_PRIORITIES.md` + memoria local como fuente unica.
4. Si hay discrepancia entre `_PRIORITIES.md` y lo que te piden, pausa y consulta al usuario/PO.

## 2. Auditoria antes de ejecutar (OBLIGATORIO)

Antes de ejecutar cualquier brief, auditar 5-15 min:
- Estado real del codigo (grep del feature, leer archivos mencionados)
- `git status` y `git log` para WIP de otros agentes + merges recientes
- Verificar que el scope del brief aun aplica (puede estar parcialmente hecho o desactualizado)

Reportar al PO con:
1. Que ya esta hecho (scope parcialmente implementado)
2. Riesgos de coordinacion (WIP ajeno, archivos compartidos)
3. Propuesta de ajuste (reducir scope, worktree, stash, esperar merge)

**Esperar OK del PO si hay riesgos antes de ejecutar.** Si no hay riesgos, arrancar y mencionar en el reporte final que se audito sin cambios.

## 3. Paralelismo multi-agente: git worktree

Si otros agentes estan activos, trabaja en worktree aislado. NO stashear WIP ajeno, NO pisar archivos compartidos.

```bash
git worktree add ../kaledpets-<agente>-<tarea> main
cd ../kaledpets-<agente>-<tarea>
git checkout -b <prefijo>/<tarea>
```

Prefijos: `dev/`, `qa/`, `infra/`, `po/` (segun el agente).

Al terminar, push branch desde el worktree. Usuario/PO decide merge. Limpiar worktree con `git worktree remove ../kaledpets-<agente>-<tarea>` una vez merged.

## 4. Auto-identificacion en reportes

Todo reporte empieza con "Soy <Rol>" (ej: "Soy Dev-1", "Soy Infra", "Soy QA"). Evita confusion cuando el usuario reenvia mensajes entre sesiones.

## 5. Criterio de calidad: skills sobre lineas

Auditar por skills cumplidas, NO por conteo de lineas. Un archivo de 600L bien estructurado (hooks extraidos, responsabilidad unica, cumple skills) es mejor que 4 archivos de 150L mal separados.

Skills relevantes del proyecto: `react-19`, `nextjs-16`, `typescript`, `tailwind-4`, `zod-4`, `zustand-5`, `shadcn-ui`.

Solo refactorizar si violan multiples skills + responsabilidad difusa.

## 6. Arquitectura DB multi-tenant (CRITICO)

- **Control plane** (`prisma/schema.prisma`, singleton `prisma.ts`): User, Tenant, Plan, Membership, Payment, audit_logs.
- **Tenant data** (mismo schema, filtro por `tenantId`): Mascota, Dueno, Visita, Guarderia, Agenda, Recordatorio, Catalogo, Servicio.
- Regla: auth/planes/pagos globales -> control plane. Negocio (mascotas, visitas, etc.) -> siempre con `tenantId`.
- NO mezclar datos de tenants. Cada query de negocio DEBE filtrar por `tenantId`.

## 7. Git Flow

- Rama principal: `main` (no `develop`).
- Prefijo por agente: `po/`, `dev/`, `qa/`, `infra/`.
- Commits firmados con `[Rol]` + `Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>`.
- NUNCA `git push origin main` ni `git push --force` sin autorizacion explicita.
- NUNCA merge a main sin autorizacion del usuario/PO.

## 8. Gestion de sesion

- Max 2h o 3 modulos por sesion. No forzar mas tareas en racha buena.
- **Checkpoint en Cerebro antes de cerrar**: guardar Progreso + 2-3 aprendizajes clave. Marcar Progreso viejo como `Activo = false`.
- Borrar `.playwright-mcp/` al cerrar si se uso.
- No emojis en codigo, emails, commits.

## 9. Certificacion: 5 Quality Gates

Framework estandar para certificar modulos:

1. **Funcional**: happy path + edge cases, E2E + QA manual documentado
2. **Seguridad**: OWASP top 10, permisos, rate limiting, audit log
3. **Calidad codigo**: 0 errores TS, skills cumplidas, cobertura minima
4. **Observabilidad**: logs estructurados, Sentry en 5xx, metricas utiles
5. **Operacional**: docs (guia + runbook), seeds, migraciones aplicadas en DB

PO hace pre-auditoria identificando gaps por gate → crea tareas Dev/QA/Infra/PO-DOCS → Certy valida formalmente.

## 10. NUNCA matar procesos globalmente (Node/npm)

Si el puerto 3000 esta ocupado, Next.js cambia a 3001, 3002, etc.

**PROHIBIDO**:
```bash
taskkill /F /IM node.exe    # mata TODO proceso node
killall node
pkill node
```

**CORRECTO** — identificar PID especifico del puerto:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <pid-especifico> /F
```

## 11. Optimizacion de tokens

- Haiku: tareas mecanicas (renombres, busquedas simples)
- Sonnet: refactor estandar, implementacion de features, fixes medianos
- Opus: solo arquitectura, bugs complejos, decisiones de diseno
