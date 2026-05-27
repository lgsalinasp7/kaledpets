# KaledPets — Contexto del Proyecto

> Fuente de verdad del producto. Todo agente lo lee al iniciar.
> Ultima revision: 2026-05-27

## Que es KaledPets

**KaledPets** es una plataforma SaaS multi-tenant para la gestión de negocios veterinarios en Colombia:
- Clínicas veterinarias
- Pet shops
- Centros de grooming

Cada tenant tiene su propio subdominio: `{slug}.kaledpets.com`

## Stack Técnico

| Capa | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router + Turbopack) |
| UI | React 19 + Tailwind CSS 4 + shadcn/ui |
| Validacion | Zod v4 |
| Estado | Zustand 5 |
| ORM | Prisma |
| DB | Neon PostgreSQL (serverless) |
| Auth | httpOnly cookies + JWT |
| Deploy | Vercel |
| Email | Resend |
| Storage | Vercel Blob |
| Monitoring | Sentry (pendiente DSN) |

## Arquitectura Multi-Tenant

- **Control Plane** (BD principal): Tenant, User, Membership, Plan, Payment, audit_logs
- **Tenant DB / schema** (por tenant): Mascota, Visita, Guarderia, Agenda, Recordatorio, Catalogo
- Aislamiento via `tenantId` en cada tabla de negocio
- Header `x-tenant-slug` para identificar tenant en requests

## Roles del Sistema

| Rol | Descripcion |
|---|---|
| `SUPER_ADMIN` | Luis Salinas — acceso total a la plataforma KaledPets |
| `ADMIN` | Dueño/gerente del tenant (clinica, pet shop, grooming) |
| `RECEPCION` | Recepcionista — agenda, mascotas, check-in/out guarderia |
| `VETERINARIO` | Veterinario — visitas, diagnosticos, vacunas |
| `GROOMER` | Peluquero — servicios grooming, cotizador |

## Modulos Fase 1 MVP

### 1. Dashboard
- KPIs del dia: citas, ingresos, mascotas en guarderia
- Alertas: recordatorios proximos, vacunas vencidas
- Acceso rapido a acciones frecuentes

### 2. Mascotas
- **Listado**: busqueda por nombre/especie/dueno, filtros, paginacion
- **Ficha mascota**: datos basicos, historial visitas, vacunas, alertas, foto
- **Nueva mascota** (modal): nombre, especie, raza, peso, dueno

### 3. Visitas / Cotizador
- Registro de visitas veterinarias + diagnostico + tratamiento
- Cotizador de servicios con precios del catálogo
- Historial por mascota

### 4. Guarderia
- Check-in / Check-out de mascotas
- Visualizacion por jaulas/espacios disponibles
- Tarifas por peso:
  - Pequeno (<10 kg): COP $50.000 / 24h
  - Mediano (10-25 kg): COP $65.000 / 24h
  - Grande (25-45 kg): COP $75.000 / 24h
  - Extra grande (>45 kg): COP $80.000 / 24h

### 5. Agenda
- Calendario de citas (vista dia/semana/mes)
- Crear/editar/cancelar citas
- Asignacion a veterinario o groomer

### 6. Recordatorios
- Recordatorios de vacunas, desparasitacion, proxima visita
- Envio por email/WhatsApp (fase 2)
- Vista lista + filtros por fecha/tipo

### 7. Catalogo Admin
- Servicios con precio (grooming por tamano, vacunas, consultas)
- Precios grooming por tamano:
  - Pequeno: tarifa base
  - Mediano: base * 1.3
  - Grande: base * 1.6
  - Extra grande (XL): base * 2.0
- Productos (alimentos, accesorios) — solo inventario fase 2

### 8. Configuracion del Tenant
- Datos del negocio (nombre, logo, direccion, telefono)
- Horarios de atencion
- Numero de espacios guarderia
- Notificaciones (email from, plantillas)

### 9. Panel Super Admin
- Lista de tenants activos
- Crear/suspender tenant
- Ver metricas por tenant

## Diseno / Brand

| Token | Valor |
|---|---|
| Color primario | `#534AB7` (purple) |
| Tipografia | Inter / Geist Sans |
| Componentes UI | shadcn/ui |
| Modo | Dark + Light (dark por defecto para app) |
| Border radius | `0.625rem` (10px) |

## Estado Inicial del Proyecto

- Repositorio: `C:\KaledPets` + GitHub conectado
- Commit inicial: vacio (sin codigo aun)
- Base de datos: pendiente crear proyecto en Neon
- Vercel: pendiente crear proyecto
- Notion: Cerebro compartido con Kaledsoft (filtrar por `Proyecto = KaledPets`)

## Tenants de Prueba (a crear)

| Slug | Nombre | Tipo |
|---|---|---|
| `demo` | Demo Clinica Veterinaria | Clinica + Grooming |

## URLs de Referencia

| Recurso | URL |
|---|---|
| Repo GitHub | (pendiente conectar) |
| Vercel | (pendiente crear proyecto) |
| Neon | (pendiente crear DB) |
| Notion Cerebro | ID: `3480ac29-4a64-8081-91b2-000bdf20de77` |
