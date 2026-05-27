# Colombia 2026 — Referencia Legal, Tributaria y Laboral

> **Fuente de verdad para KaledPets-Project.** Actualizar cada enero al publicarse decreto de salario minimo y nueva UVT.
> Ultima revision: 2026-05-27 (copiado de appInstituto/_LEGAL_COLOMBIA_2026.md)

## Salario Minimo y Auxilios

| Concepto | Valor mensual COP 2026 | Fuente |
|---|---|---|
| Salario Minimo Legal Vigente (SMMLV) | **$1.423.500** | Decreto Min Trabajo (verificar valor exacto) |
| Auxilio de Transporte | **$200.000** (aprox, verificar) | Aplica a salarios <= 2 SMMLV |
| Salario integral (>= 13 SMMLV) | **$18.505.500** | Incluye prestaciones |
| Hora ordinaria (jornada 48 h/sem, 192 h/mes) | $7.414 / hora SMMLV | Calculo derivado |

## UVT (Unidad de Valor Tributario)

| Ano | UVT | Aplicacion |
|---|---|---|
| 2026 | **~$50.000** (verificar valor DIAN) | Base para topes tributarios |
| 2025 | $49.799 | Referencia |

Topes comunes en UVT:
- Obligacion declarar renta persona natural: ingresos > 1.400 UVT (~$70M)
- Responsable IVA: ingresos > 3.500 UVT (~$175M)
- Regimen Simple Tributario: ingresos < 100.000 UVT (~$5.000M)

## IVA y Retenciones

| Concepto | Tarifa |
|---|---|
| IVA general | **19%** |
| IVA reducido (algunos servicios/bienes) | 5% |
| IVA exento | 0% |

### Retencion en la Fuente (renta)

| Concepto | Tarifa | Base minima |
|---|---|---|
| Servicios generales declarante | 4% | 4 UVT |
| Servicios generales no declarante | 6% | 4 UVT |
| Honorarios y comisiones declarante | 11% | Sin base |
| Honorarios y comisiones no declarante | 10% | Sin base |
| Compras declarante | 2.5% | 27 UVT |

### ICA (Impuesto Industria y Comercio) — Bogota

| Actividad | Tarifa por mil |
|---|---|
| Servicios profesionales (incluye software) | 9.66 x 1000 |
| Comercio | 4.14 - 11.04 x 1000 |

## Costos Laborales (Empleado Vinculado)

### Factor Prestacional Colombia

```
Salario base:                          100.00%
+ Cesantias (8.33%)                    108.33%
+ Intereses cesantias (1%)             109.33%
+ Prima servicios (8.33%)              117.66%
+ Vacaciones (4.17%)                   121.83%
+ Salud empleador (8.5%)               130.33%
+ Pension empleador (12%)              142.33%
+ ARL clase I (0.522%)                 142.86%
+ Parafiscales (9% si >10 SMMLV)*      151.86%
                                       =======
Factor total aprox:                   ~1.50 - 1.59
```

### Costo Real Hora-Hombre

| Cargo | Salario base | Costo hora real | Costo dia (8h) |
|---|---|---|---|
| Junior dev (2 SMMLV) | $2.847.000 | $22.978 | $183.825 |
| Mid dev (4 SMMLV) | $5.694.000 | $45.957 | $367.650 |
| Senior dev (8 SMMLV) | $11.388.000 | $91.913 | $735.300 |
| Lead/Architect (12 SMMLV) | $17.082.000 | $137.870 | $1.102.960 |

## Contratistas (Prestacion de Servicios)

### Tarifas Mercado Software Colombia 2026

| Perfil | Tarifa hora COP (referencia mercado) |
|---|---|
| Junior dev (0-2 anos) | $35.000 - $60.000 |
| Mid dev (2-5 anos) | $60.000 - $120.000 |
| Senior dev (5+ anos) | $120.000 - $200.000 |
| Tech Lead / Arquitecto | $180.000 - $300.000 |
| QA Manual | $40.000 - $80.000 |
| QA Automation | $80.000 - $150.000 |
| DevOps / Infra | $100.000 - $200.000 |
| PO / PM | $100.000 - $200.000 |

## Facturacion Electronica DIAN

- Resolucion DIAN 000227 del 23-sep-2025
- Datos UNICOS exigibles al adquiriente: nombre/razon social + tipo+numero identificacion + email
- PROHIBIDO exigir address/telefono/RUT al cliente

## Propiedad Intelectual Software (Ley 23/1982 + Decision Andina 351)

- Software protegido como **obra literaria**
- **Derechos morales**: del autor, irrenunciables, perpetuos
- **Obra por encargo**: derechos patrimoniales al contratante SI el contrato lo establece expresamente
- **Clausula obligatoria**: ceder derechos patrimoniales incluyendo reproduccion, distribucion, modificacion

## Habeas Data (Ley 1581/2012)

- Politica de tratamiento de datos publica
- Aviso de privacidad al titular
- Autorizacion previa, expresa e informada

## Disclaimer

Este documento es una guia de referencia para automatizacion. **No reemplaza asesoria de abogado o contador certificado humano**. Antes de firmar contratos o presentar declaraciones, consultar profesional habilitado en Colombia.
