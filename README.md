# Sistema de Tickets de Soporte (Proyecto 03)

Aplicacion Angular standalone que simula una mesa de ayuda interna estilo Jira Service Desk / Zendesk.

## Funcionalidades implementadas

- Login por roles (`usuario`, `agente`, `admin`) con datos mock.
- Lista de tickets con:
  - filtros combinados (estado, prioridad, categoria, asignado)
  - busqueda por ID/titulo/descripcion
  - orden con flechas (`? ? ?`)
  - paginado
  - columna SLA en tiempo real
- Kanban con `Angular CDK Drag & Drop`:
  - 4 columnas (`abierto`, `en_proceso`, `resuelto`, `cerrado`)
  - validacion de transiciones de estado
  - auditoria automatica al mover
- CRUD de tickets:
  - crear
  - editar
  - ver detalle
  - eliminar (admin)
- Detalle de ticket con:
  - countdown SLA grande + progreso
  - acciones por rol (tomar, resolver, cerrar, reasignar, cambiar prioridad)
  - comentarios
  - timeline de auditoria
- Configuracion SLA (solo admin):
  - respuesta/resolucion por prioridad
  - afecta solo tickets nuevos
- Log de auditoria global filtrable.
- Tema visual profesional con modo claro/oscuro.

## Estructura

- `src/app/core`: auth y modelos
- `src/app/api`: servicios de tickets, SLA y auditoria
- `src/app/features`: login, tickets, admin, auditoria
- `src/app/shared/components`: layout y componentes reutilizables (chips, SLA timer)
- `src/app/mocks`: usuarios, tickets, SLA y eventos iniciales

## Credenciales demo

- Admin: `admin@demo.com` / `admin123`
- Agente: `agente@demo.com` / `agente123`
- Usuario: `user@demo.com` / `user123`

## Scripts

```bash
npm install
npm run start
npm run build
npm run test
```

## Nota

Se usan datos en memoria (`BehaviorSubject`) para simular backend. Al recargar, los datos vuelven al estado mock inicial.
