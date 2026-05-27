# Notion — Configuracion para Agentes KaledPets

> Reusa el MCP server `notion-personal` ya configurado. Las DBs de KaledPets viven en el mismo Notion personal de Luis, filtradas por `Proyecto = KaledPets`.

## MCP Server

```bash
claude mcp list
# Debe aparecer: notion-personal (stdio) - Connected
```

Si no aparece:
```bash
claude mcp add notion-personal -s user --env 'OPENAPI_MCP_HEADERS={"Authorization":"Bearer <TOKEN>","Notion-Version":"2025-09-03"}' -- npx -y @notionhq/notion-mcp-server
```

## Cerebro Agentes (compartido con Kaledsoft)

El Cerebro es compartido. Filtrar siempre por `Proyecto = KaledPets`.

```
CEREBRO_DB_ID=3480ac29-4a64-8081-91b2-000bdf20de77
```

> **NOTA**: El ID documentado en appInstituto (`340bdce7-ef3f-81ce-b3d8-dba46dfbd416`) retorna 404. El ID correcto encontrado en sesion 2026-05-27 es `3480ac29-4a64-8081-91b2-000bdf20de77`.

### Propiedades del Cerebro

- Entrada (title), Proyecto (select: Amaxoft / Kaledsoft / **KaledPets**), Agente (select: PO/Dev/QA/Infra/Certy/Project), Tipo (select: Progreso/LeccionAprendida/ErrorResuelto/DecisionTomada), Modulo (text), Detalle (rich text), Siguiente Paso (text), Fecha (date), Activo (checkbox), SessionId (text)

## DBs Propias KaledPets (a crear en Sprint 0)

```
# Backlog KaledPets
BACKLOG_KALEDPETS_DB_ID=<pendiente>

# Bugs KaledPets
BUGS_KALEDPETS_DB_ID=<pendiente>

# Inventario Modulos KaledPets
INVENTARIO_KALEDPETS_DB_ID=<pendiente>
```

## Reglas de Consulta

- Para `query-data-source`: usar `data_source_id` (extraer con GET /v1/databases/{id})
- Para crear paginas: usar `database_id` como `parent.database_id`
- Siempre filtrar por `Proyecto = KaledPets` en el Cerebro compartido

## Estado de Configuracion

- [x] MCP server `notion-personal` operativo (heredado de Kaledsoft/Amaxoft)
- [x] Cerebro compartido identificado (`3480ac29-...`)
- [ ] Agregar `KaledPets` como opcion en propiedad `Proyecto` del Cerebro
- [ ] Crear DB Backlog KaledPets
- [ ] Crear DB Bugs KaledPets
- [ ] Crear DB Inventario Modulos KaledPets
- [ ] Poblar IDs en este archivo
