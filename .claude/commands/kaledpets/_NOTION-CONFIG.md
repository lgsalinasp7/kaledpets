# Notion — Configuracion para Agentes KaledPets

> MCP activo: `claude.ai Notion` (https://mcp.notion.com/mcp) — Connected.
> No se requiere `notion-personal` stdio separado.

## MCP Server

```bash
claude mcp list
# Debe aparecer: claude.ai Notion - Connected
```

## Cerebro Agentes (compartido con Kaledsoft)

El Cerebro es compartido. Filtrar siempre por `Proyecto = KaledPets`.

```
CEREBRO_DB_ID=3480ac29-4a64-8081-91b2-000bdf20de77
```

### Propiedades del Cerebro

- Name (title), Proyecto (select: KaledPets), Agente (select: PO/Dev/QA/Infra/Certy/Project),
  Tipo (select: Progreso/Leccion/Decision/Error Resuelto/Patron), Fecha (date), Activo (checkbox), SessionId (text)

## DBs Propias KaledPets

Creadas 2026-05-27. Pagina padre: `36d0ac29-4a64-8163-a3c6-e80b0fae3d90` (KaledPets en Cerebro Central)

```
# Backlog KaledPets
BACKLOG_KALEDPETS_DS_ID=99a01691-c70d-4151-bd60-7c40ad670f42
BACKLOG_KALEDPETS_URL=https://www.notion.so/d20c71e58ac445a7b6673a5c4077cb3e

# Bugs KaledPets
BUGS_KALEDPETS_DS_ID=1c81413d-34da-4bb5-915a-d5417061e6ff
BUGS_KALEDPETS_URL=https://www.notion.so/20a08c22da214972a5c906ed945e274f

# Inventario Modulos KaledPets
INVENTARIO_KALEDPETS_DS_ID=1d07b339-f25a-4d9d-8743-4a615923728a
INVENTARIO_KALEDPETS_URL=https://www.notion.so/551eec13d89e4c0796f4f5912c50eb60
```

### Esquema Backlog (data source: 99a01691-...)

| Propiedad | Tipo | Opciones |
|---|---|---|
| Tarea | title | — |
| Estado | select | TODO, En Progreso, Review, Done, Cancelado |
| Prioridad | select | P0, P1, P2, P3 |
| Ola | select | Ola 0, Ola 1, Ola 2 |
| Modulo | select | Setup, Dashboard, Mascotas, Visitas, Guarderia, Agenda, Recordatorios, Catalogo, Configuracion, Super Admin |
| Tipo | select | Feature, Fix, Tech Debt, Docs, Infra |
| Agente | select | Dev, QA, Infra, PO, Certy, Project |
| Sprint | text | — |
| Descripcion | rich_text | — |
| Fecha | date | — |
| ID | auto_increment | Prefix: KP |

### Esquema Bugs (data source: 1c81413d-...)

| Propiedad | Tipo | Opciones |
|---|---|---|
| Bug | title | — |
| Severidad | select | P0-Critico, P1-Alto, P2-Medio, P3-Bajo |
| Estado | select | Abierto, En Progreso, Resuelto, Cerrado, No Reproducible |
| Modulo | select | Setup, Dashboard, Mascotas, Visitas, Guarderia, Agenda, Recordatorios, Catalogo, Configuracion, Super Admin, Auth, Middleware |
| Agente | select | Dev, QA, Infra |
| Pasos | rich_text | — |
| Commit Fix | text | — |
| Fecha Reporte | date | — |
| ID | auto_increment | Prefix: BUG |

### Esquema Inventario Modulos (data source: 1d07b339-...)

| Propiedad | Tipo | Opciones |
|---|---|---|
| Modulo | title | — |
| Estado | select | No Iniciado, En Desarrollo, Funcional, Certificado |
| Prioridad | select | P0, P1, P2 |
| Ola | select | Ola 0, Ola 1, Ola 2 |
| Agente | select | Dev, QA, Infra, Certy |
| Errores TS | number | — |
| Gates OK | multi_select | Funcional, Seguridad, Codigo, Observabilidad, Operacional |
| Cobertura Tests | number | — |
| Notas | rich_text | — |

## Reglas de Consulta

- Para crear paginas en DB: usar `data_source_id` en parent
- Para buscar en Backlog: `notion-search` con `data_source_url=collection://99a01691-...`
- Para reportar bug: crear pagina en Bugs con Estado=Abierto
- Cerebro: siempre filtrar por `Proyecto = KaledPets`

## Estado de Configuracion

- [x] MCP `claude.ai Notion` operativo
- [x] Cerebro compartido identificado + opcion KaledPets existente
- [x] DB Backlog KaledPets creada
- [x] DB Bugs KaledPets creada
- [x] DB Inventario Modulos KaledPets creada
- [x] IDs poblados en este archivo
