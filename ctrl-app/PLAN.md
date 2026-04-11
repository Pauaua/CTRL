# Plan de Migración — ALT Forestación (Spring Boot → Next.js)

> Documento de seguimiento. Marcar con `[x]` al completar cada ítem.

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind v4 |
| Base de datos | PostgreSQL (Supabase) via Prisma 7 |
| Auth | Auth.js v5 (Credentials) |
| Imágenes | Cloudinary |
| Email | Resend |
| Deploy | Vercel |

---

## Modelo de datos (nuevo schema — rediseñado)

```
Usuario
  └─► ProyectoMiembro ◄─── Proyecto
            └─► Cargo (específico por proyecto)
                    └─► Tarea
                           └─► TareaAsignacion ◄─── Usuario
```

**Tablas:** `usuarios`, `proyectos`, `cargos`, `proyecto_miembros`, `tareas`, `tarea_asignaciones`

---

## Prioridad 1 — Fixes bloqueantes

- [x] Fix `lib/auth.ts` — quitar `include: { cargo: true }` (cargo ya no es relación directa en Usuario)
- [x] Fix `lib/validations.ts` — actualizar `CargoSchema`, `TareaSchema`, `UsuarioSchema`
- [x] Reescribir `prisma/seed.ts` — usar nuevo schema (cargo por proyecto, ProyectoMiembro, TareaAsignacion)

---

## Prioridad 2 — Server Actions

- [x] `actions/auth.actions.ts` — registro de usuario, logout
- [x] `actions/perfil.actions.ts` — actualizar datos personales + foto de perfil
- [x] `actions/usuario.actions.ts` — CRUD completo (solo ADMIN)
- [x] `actions/cargo.actions.ts` — CRUD (cargo es por proyecto)
- [x] `actions/proyecto.actions.ts` — CRUD + gestión de miembros (ProyectoMiembro)
- [x] `actions/tarea.actions.ts` — CRUD + asignaciones múltiples (TareaAsignacion)
- [x] `actions/asignacion.actions.ts` — asignar/desasignar usuario a proyecto con cargo

---

## Prioridad 3 — Layout del dashboard

- [x] `components/layout/Sidebar.tsx` — nav: Dashboard, Proyectos, Tareas, Cargos, Usuarios (admin), Perfil, Salir
- [x] `components/layout/Topbar.tsx` — nombre usuario, foto, rol, ThemeToggle
- [x] `app/(dashboard)/layout.tsx` — integrar Sidebar + Topbar con SessionProvider

---

## Prioridad 4 — Páginas públicas

- [x] `app/(public)/login/page.tsx` — form email o username + password, manejo de error
- [x] `app/(public)/registro/page.tsx` — form completo con foto opcional
- [x] `app/(public)/page.tsx` — landing: Hero, features cards, AccesoSection, Footer

### Componentes landing
- [x] `components/landing/Navbar.tsx`
- [x] `components/landing/Hero.tsx`
- [x] `components/landing/AccesoSection.tsx`
- [x] `components/landing/ContactoForm.tsx`
- [x] `components/landing/Footer.tsx`
- [x] `components/landing/SolicitudModal.tsx`
- [x] `components/landing/VideoSection.tsx`

---

## Prioridad 5 — Páginas del dashboard

### Dashboard home
- [x] `app/(dashboard)/dashboard/page.tsx` — stat cards + accesos rápidos

### Usuarios (solo ADMIN)
- [x] `app/(dashboard)/usuarios/page.tsx` — lista con foto, username, nombre, email, rol, estado
- [x] `app/(dashboard)/usuarios/[id]/page.tsx` — detalle + proyectos/cargo
- [x] `app/(dashboard)/usuarios/nuevo/page.tsx` — form crear
- [x] `app/(dashboard)/usuarios/[id]/editar/page.tsx` — form editar

### Cargos
- [x] `app/(dashboard)/cargos/page.tsx` — lista de cargos por proyecto
- [x] `app/(dashboard)/cargos/[id]/page.tsx` — detalle + miembros + tareas
- [x] `app/(dashboard)/cargos/nuevo/page.tsx` — form crear (selecciona proyecto)
- [x] `app/(dashboard)/cargos/[id]/editar/page.tsx` — form editar

### Proyectos
- [x] `app/(dashboard)/proyectos/page.tsx` — lista de proyectos con estado
- [x] `app/(dashboard)/proyectos/[id]/page.tsx` — detalle + equipo + tareas
- [x] `app/(dashboard)/proyectos/nuevo/page.tsx` — form crear
- [x] `app/(dashboard)/proyectos/[id]/editar/page.tsx` — form editar

### Tareas
- [x] `app/(dashboard)/tareas/page.tsx` — lista con proyecto, cargo, asignados, estado, prioridad
- [x] `app/(dashboard)/tareas/[id]/page.tsx` — detalle + asignados con quitar
- [x] `app/(dashboard)/tareas/nuevo/page.tsx` — form crear (selecciona proyecto → filtra cargos)
- [x] `app/(dashboard)/tareas/[id]/editar/page.tsx` — form editar

### Asignaciones
- [x] `app/(dashboard)/asignaciones/page.tsx` — gestión de miembros por proyecto (agregar/quitar + cargo)

---

## Notas de diseño

- Tema oscuro por defecto, claro disponible. Las variables CSS ya están en `globals.css`.
- Paleta: verde oscuro `#1c4a20` → brillante `#6abe70`, fondo `#0b0f0b`.
- Fuente: Inter (200–600). Sin emojis en UI excepto donde el original los tenía.
- Roles: `ADMIN` (acceso total) | `MEMBER` (ver + editar, no crear/eliminar).
- El original usaba navbar horizontal; en Next.js usamos **sidebar** lateral.

---

## Referencias

- Repositorio original (Spring Boot): https://github.com/Pauaua/ALT
- 22 templates Thymeleaf migrados: index, login, registro, dashboard, perfil, acceso-denegado, cargos, crear-cargo, editar-cargo, detalle-cargo, proyectos-home, crear-proyecto, editar-proyecto, detalle-proyecto, tareas, crear-tarea, editar-tarea, detalle-tarea, usuarios, crear-usuario, editar-usuario, detalle-usuario
