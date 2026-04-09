# Migración ALT Forestación — Spring Boot → Next.js 15 + Vercel

> Plan completo para migrar el sistema de gestión de forestación al stack
> React + Next.js 15 (App Router) + Prisma + Auth.js + Vercel.
> La base de datos PostgreSQL (Supabase), Cloudinary y Resend **no cambian**.

---

## Índice

1. [Inventario del proyecto actual](#1-inventario-del-proyecto-actual)
2. [Stack nuevo y justificación](#2-stack-nuevo-y-justificación)
3. [Fase 1 — Setup del proyecto](#3-fase-1--setup-del-proyecto)
4. [Fase 2 — Base de datos con Prisma](#4-fase-2--base-de-datos-con-prisma)
5. [Fase 3 — Autenticación con Auth.js](#5-fase-3--autenticación-con-authjs)
6. [Fase 4 — Server Actions](#6-fase-4--server-actions)
7. [Fase 5 — Páginas y componentes](#7-fase-5--páginas-y-componentes)
8. [Fase 6 — Assets estáticos](#8-fase-6--assets-estáticos)
9. [Fase 7 — Deploy en Vercel](#9-fase-7--deploy-en-vercel)
10. [Fase 8 — Migración de datos existentes](#10-fase-8--migración-de-datos-existentes)
11. [Orden de ejecución y tiempos](#11-orden-de-ejecución-y-tiempos)
12. [Qué no cambia entre stacks](#12-qué-no-cambia-entre-stacks)

---

## 1. Inventario del proyecto actual

### Rutas y controllers

| Controller Java | Rutas | Acceso |
|----------------|-------|--------|
| `AppController` | `/`, `/login`, `/registro`, `/dashboard`, `/perfil`, `/contacto` | Público / autenticado |
| `UsuarioController` | `/usuarios/**` | Solo ADMIN |
| `CargoController` | `/cargos/**` | ADMIN (crear/eliminar) + MEMBER (ver/editar) |
| `ProyectoController` | `/proyectos/**` | ADMIN (crear/eliminar) + MEMBER (ver/editar) |
| `TareaController` | `/tareas/**` | ADMIN (crear/eliminar) + MEMBER (ver/editar) |
| `AsignacionController` | `/asignaciones/**` | Solo ADMIN |

### Modelos de datos (JPA → Prisma)

| Entidad | Campos clave | Relaciones |
|---------|-------------|------------|
| `Cargo` | nombre (unique), descripcion, tareasPrincipales, tareasSecundarias, otros | OneToMany → Usuario |
| `Usuario` | username (unique), email (unique), password (BCrypt), rol (ADMIN\|MEMBER), estado (ACTIVO\|INACTIVO), nombre, apellido, telefono, fotoPerfil | FK → Cargo, FK → Proyectos |
| `Proyectos` | nombre, descripcion, ubicacion, fechaInicio, fechaFin, estado (INICIAL\|EN_DESARROLLO\|AVANZADA\|FINALIZADA) | FK → personaACargo (Usuario), OneToMany → Tarea |
| `Tarea` | nombre, actividadesARealizar | FK → personaACargo (Usuario), FK → proyecto (Proyectos) |

### Servicios externos

| Servicio | Uso actual | En Next.js |
|----------|-----------|------------|
| Supabase PostgreSQL | Base de datos producción | Misma DB, solo cambia el cliente (Prisma) |
| Cloudinary | Almacenamiento de fotos de perfil | Mismo servicio, SDK JS |
| Resend | Notificaciones de registro + formulario de contacto | Mismo servicio, SDK JS |

### Reglas de negocio

- **ADMIN**: CRUD completo en todo
- **MEMBER**: ver + editar, **sin poder eliminar** nada
- Cualquier autenticado: ver y editar **su propio perfil** (no puede cambiar email ni username)
- Registro público: crea cuenta como MEMBER con estado ACTIVO
- Login: acepta **email o username** indistintamente
- Eliminar cargo: verificar que no tenga usuarios asignados antes de proceder

---

## 2. Stack nuevo y justificación

| Capa | Tecnología | Reemplaza |
|------|-----------|-----------|
| Framework | Next.js 15 (App Router) | Spring Boot |
| UI | React 19 + Server Components | Thymeleaf |
| Auth | Auth.js v5 (NextAuth) | Spring Security |
| ORM | Prisma | JPA + Hibernate |
| DB | PostgreSQL (Supabase) — sin cambios | H2 (dev) / PostgreSQL (prod) |
| Estilos | Tailwind CSS v4 + CSS variables | styles.css + sidebar.css |
| Fotos | Cloudinary JS SDK | Cloudinary Java SDK |
| Email | Resend JS SDK | Resend Java SDK |
| Deploy | Vercel | Render / Clever Cloud |
| Validaciones | Zod | Jakarta Bean Validation |
| Lenguaje | TypeScript | Java 17 |

---

## 3. Fase 1 — Setup del proyecto

### 3.1 Crear el proyecto

```bash
npx create-next-app@latest alt-next \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd alt-next
```

### 3.2 Instalar dependencias

```bash
# Autenticación
npm install next-auth@beta @auth/prisma-adapter

# ORM
npm install @prisma/client
npm install -D prisma

# Seguridad
npm install bcryptjs
npm install -D @types/bcryptjs

# Validaciones
npm install zod

# Cloudinary
npm install cloudinary

# Email
npm install resend
```

### 3.3 Estructura de carpetas completa

```
alt-next/
├── src/
│   ├── app/
│   │   ├── (public)/                  # Grupo: rutas sin sidebar
│   │   │   ├── page.tsx               # Landing page (index.html)
│   │   │   ├── login/
│   │   │   │   └── page.tsx           # Login (login.html)
│   │   │   └── registro/
│   │   │       └── page.tsx           # Registro (registro.html)
│   │   │
│   │   ├── (dashboard)/               # Grupo: rutas con sidebar
│   │   │   ├── layout.tsx             # Sidebar layout (fragments/layout.html)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx           # Dashboard (dashboard.html)
│   │   │   ├── perfil/
│   │   │   │   └── page.tsx           # Perfil propio (perfil.html)
│   │   │   ├── usuarios/
│   │   │   │   ├── page.tsx           # Lista (usuarios.html)
│   │   │   │   ├── nuevo/
│   │   │   │   │   └── page.tsx       # Crear (crear-usuario.html)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx       # Detalle (detalle-usuario.html)
│   │   │   │       └── editar/
│   │   │   │           └── page.tsx   # Editar (editar-usuario.html)
│   │   │   ├── cargos/
│   │   │   │   ├── page.tsx           # Lista (cargos.html)
│   │   │   │   ├── nuevo/page.tsx     # Crear (crear-cargo.html)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx       # Detalle (detalle-cargo.html)
│   │   │   │       └── editar/page.tsx
│   │   │   ├── proyectos/
│   │   │   │   ├── page.tsx           # Lista (proyectos-home.html)
│   │   │   │   ├── nuevo/page.tsx     # Crear (crear-proyecto.html)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx       # Detalle (detalle-proyecto.html)
│   │   │   │       └── editar/page.tsx
│   │   │   ├── tareas/
│   │   │   │   ├── page.tsx           # Lista (tareas.html)
│   │   │   │   ├── nuevo/page.tsx     # Crear (crear-tarea.html)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx       # Detalle (detalle-tarea.html)
│   │   │   │       └── editar/page.tsx
│   │   │   └── asignaciones/
│   │   │       └── page.tsx           # Asignaciones (asignaciones.html)
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts       # Handler de NextAuth
│   │   │   ├── upload/
│   │   │   │   └── route.ts           # Upload a Cloudinary
│   │   │   └── contacto/
│   │   │       └── route.ts           # Formulario de contacto con Resend
│   │   │
│   │   ├── acceso-denegado/
│   │   │   └── page.tsx               # (acceso-denegado.html)
│   │   ├── layout.tsx                 # Root layout (fuentes, tema)
│   │   └── globals.css                # Variables CSS + reset
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx            # sidebar.css → componente React
│   │   │   └── Topbar.tsx
│   │   ├── landing/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── VideoSection.tsx
│   │   │   ├── AccesoSection.tsx
│   │   │   ├── ContactoForm.tsx
│   │   │   ├── SolicitudModal.tsx
│   │   │   └── Footer.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Badge.tsx
│   │       └── ThemeToggle.tsx
│   │
│   ├── actions/                       # Server Actions (reemplazan @PostMapping)
│   │   ├── auth.actions.ts            # registro, login redirect
│   │   ├── usuario.actions.ts
│   │   ├── cargo.actions.ts
│   │   ├── proyecto.actions.ts
│   │   ├── tarea.actions.ts
│   │   ├── asignacion.actions.ts
│   │   └── perfil.actions.ts
│   │
│   ├── lib/
│   │   ├── prisma.ts                  # Singleton del cliente Prisma
│   │   ├── auth.ts                    # Config de Auth.js
│   │   ├── cloudinary.ts              # Config de Cloudinary
│   │   ├── resend.ts                  # Config de Resend
│   │   └── validations.ts             # Schemas Zod (reemplazan @Valid)
│   │
│   ├── types/
│   │   └── next-auth.d.ts             # Extensión de tipos de sesión
│   │
│   └── middleware.ts                  # Protección de rutas (SecurityConfig)
│
├── prisma/
│   ├── schema.prisma                  # Modelos (reemplazan entidades JPA)
│   └── seed.ts                        # Datos iniciales (DataInitializer.java)
│
├── public/
│   └── img/                           # Copiar desde static/img/
│
├── .env.local                         # Variables locales (no commitear)
├── .env.example                       # Plantilla pública
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 4. Fase 2 — Base de datos con Prisma

### 4.1 Inicializar Prisma

```bash
npx prisma init
```

Esto crea `prisma/schema.prisma` y agrega `DATABASE_URL` al `.env`.

### 4.2 Schema completo (`prisma/schema.prisma`)

Traducción exacta de los 4 modelos JPA:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Cargo {
  id                Int       @id @default(autoincrement())
  nombre            String    @unique @db.VarChar(100)
  descripcion       String?   @db.VarChar(500)
  tareasPrincipales String?   @db.VarChar(1000) @map("tareas_principales")
  tareasSecundarias String?   @db.VarChar(1000) @map("tareas_secundarias")
  otros             String?   @db.VarChar(500)
  usuarios          Usuario[]

  @@map("cargos")
}

model Usuario {
  id            Int      @id @default(autoincrement())
  username      String   @unique @db.VarChar(50)
  nombre        String   @db.VarChar(100)
  apellido      String   @db.VarChar(100)
  email         String   @unique
  password      String
  rol           String   @default("MEMBER")
  estado        String   @default("ACTIVO")
  fechaCreacion DateTime @default(now()) @map("fecha_creacion")
  telefono      String?
  fotoPerfil    String?  @map("foto_perfil")

  cargoId    Int?
  cargo      Cargo?     @relation(fields: [cargoId], references: [id])

  proyectoId Int?
  proyecto   Proyectos? @relation("MiembrosProyecto", fields: [proyectoId], references: [id])

  proyectosACargo Proyectos[] @relation("PersonaACargo")
  tareasACargo    Tarea[]     @relation("PersonaACargoTarea")

  @@map("usuarios")
}

model Proyectos {
  id          Int       @id @default(autoincrement())
  nombre      String    @db.VarChar(150)
  descripcion String?   @db.VarChar(500)
  ubicacion   String?   @db.VarChar(200)
  fechaInicio DateTime? @db.Date @map("fecha_inicio")
  fechaFin    DateTime? @db.Date @map("fecha_fin")
  estado      String    @default("INICIAL")

  personaACargoId Int?
  personaACargo   Usuario? @relation("PersonaACargo", fields: [personaACargoId], references: [id])

  tareas   Tarea[]
  miembros Usuario[] @relation("MiembrosProyecto")

  @@map("proyectos")
}

model Tarea {
  id                   Int    @id @default(autoincrement())
  nombre               String
  actividadesARealizar String? @map("actividades_a_realizar")

  personaACargoId Int?
  personaACargo   Usuario?  @relation("PersonaACargoTarea", fields: [personaACargoId], references: [id])

  proyectoId Int
  proyecto   Proyectos @relation(fields: [proyectoId], references: [id], onDelete: Cascade)

  @@map("tareas")
}
```

### 4.3 Variables de entorno (`.env.local`)

```env
# PostgreSQL Supabase
# Puerto 6543 = pooler (para serverless/Vercel)
# Puerto 5432 = directo (para migraciones)
DATABASE_URL="postgresql://postgres.XXXX:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.XXXX:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres"

# Auth.js — genera con: openssl rand -base64 32
AUTH_SECRET="tu_secreto_aqui"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary (mismos valores que en application-prod.properties)
CLOUDINARY_CLOUD_NAME="tu_cloud_name"
CLOUDINARY_API_KEY="tu_api_key"
CLOUDINARY_API_SECRET="tu_api_secret"

# Resend (mismo valor que en application.properties)
RESEND_API_KEY="re_xxxxxxxxxxxx"
RESEND_FROM="ALT Forestación <noreply@asamblealastorres.cl>"
RESEND_ADMIN_EMAIL="contacto@asamblealastorres.cl"
```

### 4.4 `.env.example` (commitear esto, no el `.env.local`)

```env
DATABASE_URL=""
DIRECT_URL=""
AUTH_SECRET=""
NEXTAUTH_URL="http://localhost:3000"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
RESEND_API_KEY=""
RESEND_FROM=""
RESEND_ADMIN_EMAIL=""
```

### 4.5 Comandos de base de datos

```bash
# Si la DB Supabase ya tiene datos del proyecto Spring Boot:
npx prisma db pull        # Genera el schema desde la DB existente
npx prisma generate       # Genera el cliente TypeScript

# Si partes desde cero (DB vacía):
npx prisma migrate dev --name init
npx prisma generate

# Ejecutar seed de datos iniciales:
npx prisma db seed
```

### 4.6 Seed (`prisma/seed.ts`)

Equivalente exacto al `DataInitializer.java`:

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Cargo: Coordinador General
  const cargoAdmin = await prisma.cargo.upsert({
    where: { nombre: "Coordinador General" },
    update: {},
    create: {
      nombre: "Coordinador General",
      descripcion: "Coordina y supervisa todas las actividades de la organización",
      tareasPrincipales: "Planificación estratégica, gestión de proyectos, coordinación de equipos",
      tareasSecundarias: "Informes de avance, comunicación externa",
    },
  });

  // Cargo: Miembro de Campo
  const cargoMiembro = await prisma.cargo.upsert({
    where: { nombre: "Miembro de Campo" },
    update: {},
    create: {
      nombre: "Miembro de Campo",
      descripcion: "Ejecuta actividades operativas en terreno",
      tareasPrincipales: "Siembra, mantenimiento, registro de datos",
      tareasSecundarias: "Apoyo logístico, capacitaciones",
    },
  });

  // Usuario ADMIN
  await prisma.usuario.upsert({
    where: { email: "admin@ctrl.com" },
    update: {},
    create: {
      username: "admin",
      nombre: "Administrador",
      apellido: "Principal",
      email: "admin@ctrl.com",
      password: await bcrypt.hash("Admin123", 10),
      rol: "ADMIN",
      estado: "ACTIVO",
      telefono: "+56 9 0000 0000",
      cargoId: cargoAdmin.id,
    },
  });

  // Usuario MEMBER
  await prisma.usuario.upsert({
    where: { email: "miembro@ctrl.com" },
    update: {},
    create: {
      username: "miembro",
      nombre: "Miembro",
      apellido: "De Prueba",
      email: "miembro@ctrl.com",
      password: await bcrypt.hash("Member123", 10),
      rol: "MEMBER",
      estado: "ACTIVO",
      telefono: "+56 9 1111 1111",
      cargoId: cargoMiembro.id,
    },
  });

  console.log("Seed completado");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Agregar en `package.json`:

```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

### 4.7 Cliente Prisma singleton (`src/lib/prisma.ts`)

Necesario para evitar múltiples conexiones en desarrollo con hot reload:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ log: ["error"] });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

---

## 5. Fase 3 — Autenticación con Auth.js

Reemplaza `SecurityConfig.java` + `UserDetailsServiceImpl.java` + el formulario de login.

### 5.1 Configuración principal (`src/lib/auth.ts`)

```typescript
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        identifier: { label: "Email o Username" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const { identifier, password } = credentials as {
          identifier: string;
          password: string;
        };

        if (!identifier || !password) return null;

        // Busca por email O username (igual que UserDetailsServiceImpl)
        const user = await prisma.usuario.findFirst({
          where: {
            OR: [{ email: identifier }, { username: identifier }],
            estado: "ACTIVO",
          },
          include: { cargo: true },
        });

        if (!user) return null;

        const passwordOk = await bcrypt.compare(password, user.password);
        if (!passwordOk) return null;

        return {
          id: String(user.id),
          name: `${user.nombre} ${user.apellido}`,
          email: user.email,
          username: user.username,
          role: user.rol,
          fotoPerfil: user.fotoPerfil ?? null,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.username = (user as any).username;
        token.fotoPerfil = (user as any).fotoPerfil;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      session.user.username = token.username as string;
      session.user.fotoPerfil = token.fotoPerfil as string | null;
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" },
});
```

### 5.2 Extender tipos de sesión (`src/types/next-auth.d.ts`)

```typescript
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: string;
      username: string;
      fotoPerfil: string | null;
    };
  }
}
```

### 5.3 API route de NextAuth (`src/app/api/auth/[...nextauth]/route.ts`)

```typescript
import { handlers } from "@/lib/auth";
export const { GET, POST } = handlers;
```

### 5.4 Middleware de protección de rutas (`src/middleware.ts`)

Reemplaza el bloque `authorizeHttpRequests` de `SecurityConfig.java`:

```typescript
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const isLoggedIn = !!session;
  const role = session?.user?.role;
  const path = nextUrl.pathname;

  // Rutas públicas: no requieren nada
  const publicPaths = ["/", "/login", "/registro"];
  if (publicPaths.some((p) => path === p)) {
    return NextResponse.next();
  }

  // No autenticado → redirigir a login
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Solo ADMIN: gestión de usuarios y asignaciones
  const adminOnlyPrefixes = ["/usuarios", "/asignaciones"];
  if (adminOnlyPrefixes.some((p) => path.startsWith(p)) && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/acceso-denegado", nextUrl));
  }

  // Solo ADMIN: crear o eliminar en cargos/proyectos/tareas
  const adminActions = /^\/(cargos|proyectos|tareas)\/(nuevo|[0-9]+\/eliminar)/.test(path);
  if (adminActions && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/acceso-denegado", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon|.*\\.png$).*)"],
};
```

### 5.5 Login page (`src/app/(public)/login/page.tsx`)

```typescript
"use client";
import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");

  // Flash messages del registro (equivalente a th:if="${success}")
  const success = searchParams.get("success");
  const warnFoto = searchParams.get("warnFoto");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const result = await signIn("credentials", {
      identifier: form.get("identifier"),
      password: form.get("password"),
      redirect: false,
    });

    if (result?.error) {
      setError("Credenciales inválidas. Por favor, intenta de nuevo.");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    // Replicar el HTML de login.html:
    // - Mismo estilo dark/green
    // - Campo "Email o Username" con name="identifier"
    // - Mostrar {error} si existe
    // - Mostrar {success} si existe (mensaje verde)
    // - Mostrar {warnFoto} si existe (mensaje info)
    <div>...</div>
  );
}
```

---

## 6. Fase 4 — Server Actions

Las **Server Actions** reemplazan los `@PostMapping` de los controllers Java.
Se declaran con `"use server"`, se llaman directamente desde los formularios React,
y corren en el servidor (con acceso a Prisma y la sesión).

### 6.1 Patrón base — Cargo (`src/actions/cargo.actions.ts`)

```typescript
"use server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

// Schema de validación (reemplaza @Valid + BindingResult)
const CargoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(100),
  descripcion: z.string().max(500).optional(),
  tareasPrincipales: z.string().max(1000).optional(),
  tareasSecundarias: z.string().max(1000).optional(),
  otros: z.string().max(500).optional(),
});

// Equivale a @PostMapping("/cargos/crear")
export async function crearCargo(prevState: any, formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return { error: "No autorizado" };

  const parsed = CargoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const existe = await prisma.cargo.findUnique({
    where: { nombre: parsed.data.nombre },
  });
  if (existe) return { error: "Ya existe un cargo con ese nombre" };

  await prisma.cargo.create({ data: parsed.data });
  revalidatePath("/cargos");
  redirect("/cargos");
}

// Equivale a @PostMapping("/cargos/actualizar/{id}")
export async function actualizarCargo(id: number, prevState: any, formData: FormData) {
  const session = await auth();
  if (!session) return { error: "No autorizado" };

  const parsed = CargoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const cargo = await prisma.cargo.findUnique({ where: { id } });
  if (!cargo) return { error: "Cargo no encontrado" };

  if (cargo.nombre !== parsed.data.nombre) {
    const existe = await prisma.cargo.findUnique({ where: { nombre: parsed.data.nombre } });
    if (existe) return { error: "Ya existe un cargo con ese nombre" };
  }

  await prisma.cargo.update({ where: { id }, data: parsed.data });
  revalidatePath("/cargos");
  redirect("/cargos");
}

// Equivale a @PostMapping("/cargos/eliminar/{id}")
export async function eliminarCargo(id: number) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return { error: "No autorizado" };

  // Misma verificación que CargoController: no eliminar si tiene usuarios
  const count = await prisma.usuario.count({ where: { cargoId: id } });
  if (count > 0) {
    return { error: "No se puede eliminar el cargo porque tiene usuarios asignados" };
  }

  await prisma.cargo.delete({ where: { id } });
  revalidatePath("/cargos");
}
```

### 6.2 Actions a implementar (una por entidad)

| Archivo | Equivale a |
|---------|-----------|
| `cargo.actions.ts` | `CargoController.java` — crear, actualizar, eliminar |
| `usuario.actions.ts` | `UsuarioController.java` — crear, actualizar, eliminar |
| `proyecto.actions.ts` | `ProyectoController.java` — crear, actualizar, eliminar |
| `tarea.actions.ts` | `TareaController.java` — crear, actualizar, eliminar |
| `asignacion.actions.ts` | `AsignacionController.java` — asignarAUsuario, asignarAProyecto, asignarATarea |
| `perfil.actions.ts` | `AppController.actualizarPerfil()` — editar solo campos propios |
| `auth.actions.ts` | `AppController.procesarRegistro()` — registro público como MEMBER |

### 6.3 Registro de usuario (`src/actions/auth.actions.ts`)

```typescript
"use server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { uploadFoto } from "@/lib/cloudinary";

const RegistroSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/),
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  telefono: z.string().optional(),
});

export async function registrarUsuario(prevState: any, formData: FormData) {
  const parsed = RegistroSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { username, email, password, ...rest } = parsed.data;

  if (await prisma.usuario.findUnique({ where: { email } })) {
    return { error: "El email ya está registrado" };
  }
  if (await prisma.usuario.findUnique({ where: { username } })) {
    return { error: "El username ya está en uso" };
  }

  let fotoPerfil: string | null = null;
  const foto = formData.get("foto") as File | null;
  if (foto && foto.size > 0) {
    try {
      fotoPerfil = await uploadFoto(foto);
    } catch {
      // Se crea el usuario igualmente, el aviso de foto se pasa por query param
    }
  }

  const cargoId = formData.get("cargoId");
  const proyectoId = formData.get("proyectoId");

  await prisma.usuario.create({
    data: {
      ...rest,
      username,
      email,
      password: await bcrypt.hash(password, 10),
      rol: "MEMBER",
      estado: "ACTIVO",
      fotoPerfil,
      cargoId: cargoId ? Number(cargoId) : null,
      proyectoId: proyectoId ? Number(proyectoId) : null,
    },
  });

  const params = new URLSearchParams({
    success: "Cuenta creada exitosamente. Inicia sesión.",
    ...(fotoPerfil === null && foto && foto.size > 0
      ? { warnFoto: "La cuenta se creó correctamente, pero no se pudo guardar la foto." }
      : {}),
  });

  redirect(`/login?${params.toString()}`);
}
```

### 6.4 Upload a Cloudinary (`src/app/api/upload/route.ts`)

```typescript
import { v2 as cloudinary } from "cloudinary";
import { auth } from "@/lib/auth";
import { NextRequest } from "next/server";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("foto") as File;

  if (!file || file.size === 0) {
    return Response.json({ error: "No se recibió archivo" }, { status: 400 });
  }

  // Misma restricción de 5MB que application.properties
  if (file.size > 5 * 1024 * 1024) {
    return Response.json({ error: "El archivo supera los 5MB" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "alt-forestacion", resource_type: "image" }, (err, res) =>
        err ? reject(err) : resolve(res as any)
      )
      .end(buffer);
  });

  return Response.json({ url: result.secure_url });
}
```

### 6.5 Formulario de contacto con Resend (`src/app/api/contacto/route.ts`)

```typescript
import { Resend } from "resend";
import { NextRequest } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nombre, social, email, mensaje } = body;

  if (!nombre || !email || !mensaje) {
    return Response.json({ error: "Campos requeridos faltantes" }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    console.info("Resend no configurado — se omite mensaje de contacto");
    return Response.json({ ok: true });
  }

  await resend.emails.send({
    from: process.env.RESEND_FROM!,
    to: process.env.RESEND_ADMIN_EMAIL!,
    replyTo: email,
    subject: `Contacto desde ALT: ${nombre}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:2rem;">
        <h2 style="color:#2d6a4f;">Nuevo mensaje de contacto — ALT</h2>
        <table style="width:100%;border-collapse:collapse;margin-top:1rem;">
          <tr><td style="padding:0.5rem;font-weight:600;width:130px;">Nombre</td>
              <td style="padding:0.5rem;">${nombre}</td></tr>
          <tr style="background:#f4f4f4;"><td style="padding:0.5rem;font-weight:600;">Red social</td>
              <td style="padding:0.5rem;">${social || "—"}</td></tr>
          <tr><td style="padding:0.5rem;font-weight:600;">Correo</td>
              <td style="padding:0.5rem;">${email}</td></tr>
          <tr style="background:#f4f4f4;"><td style="padding:0.5rem;font-weight:600;vertical-align:top;">Mensaje</td>
              <td style="padding:0.5rem;">${mensaje.replace(/\n/g, "<br>")}</td></tr>
        </table>
      </div>
    `,
  });

  return Response.json({ ok: true });
}
```

---

## 7. Fase 5 — Páginas y componentes

### 7.1 Root layout (`src/app/layout.tsx`)

```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ALT — Asamblea Las Torres",
  description: "Sistema de Gestión de Forestación Nativa",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Script inline que lee localStorage y setea data-theme antes del render */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=localStorage.getItem('ctrl-theme')||'dark';document.documentElement.setAttribute('data-theme',s);})();`,
          }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

### 7.2 CSS global (`src/app/globals.css`)

Copiar exactamente las CSS variables de `styles.css` más el reset:

```css
/* ─── VARIABLES DARK MODE ─────────────────────── */
:root {
  --color-bg:              #0b0f0b;
  --color-surface:         #121812;
  --color-surface-raised:  #192219;
  --color-surface-hover:   rgba(40, 80, 40, 0.12);
  --color-verde-oscuro:    #1c4a20;
  --color-verde-medio:     #2d7035;
  --color-verde-claro:     #52a857;
  --color-verde-brillante: #6abe70;
  --color-verde-sage:      #7aab80;
  --color-rojo:            #c0392b;
  --color-azul:            #2980b9;
  --color-ambar:           #d68910;
  --color-texto:           #dde8dd;
  --color-texto-secundario:#7a9e7e;
  --color-texto-muted:     #4a6e50;
  --color-borde:           #1e3820;
  --color-borde-claro:     #2a4a2e;
  --color-sidebar-top:     #0f160f;
  --color-sidebar-mid:     #0c1410;
  --color-sidebar-bot:     #091209;
  --shadow-sm:  0 1px 4px rgba(0,0,0,0.35);
  --shadow-md:  0 4px 16px rgba(0,0,0,0.4);
  --shadow-lg:  0 12px 32px rgba(0,0,0,0.5);
  --shadow-green: 0 8px 24px rgba(46, 125, 50, 0.18);
}

/* ─── VARIABLES LIGHT MODE ────────────────────── */
[data-theme="light"] {
  --color-bg:              #f0f4ed;
  --color-surface:         #ffffff;
  --color-surface-raised:  #e8f0e4;
  --color-surface-hover:   rgba(60, 110, 60, 0.07);
  --color-verde-medio:     #3a8a42;
  --color-verde-claro:     #2a7030;
  --color-verde-brillante: #3a9040;
  --color-verde-sage:      #5a8c60;
  --color-texto:           #1a2e1c;
  --color-texto-secundario:#4a6e4e;
  --color-texto-muted:     #7a9e7e;
  --color-borde:           #c8dcc8;
  --color-borde-claro:     #daeada;
  --shadow-sm:  0 1px 4px rgba(0,0,0,0.08);
  --shadow-md:  0 4px 16px rgba(0,0,0,0.1);
  --shadow-lg:  0 12px 32px rgba(0,0,0,0.15);
  --shadow-green: 0 8px 24px rgba(46, 125, 50, 0.12);
}

/* ─── RESET ───────────────────────────────────── */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', system-ui, sans-serif;
  font-weight: 300;
  background-color: var(--color-bg);
  color: var(--color-texto);
  line-height: 1.65;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}
```

### 7.3 Landing page — mapeo de secciones

La landing page (`src/app/(public)/page.tsx`) se construye ensamblando los componentes:

```typescript
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import VideoSection from "@/components/landing/VideoSection";
import AccesoSection from "@/components/landing/AccesoSection";
import ContactoForm from "@/components/landing/ContactoForm";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <Hero />
      <VideoSection />
      <AccesoSection />
      <ContactoForm />
      <Footer />
    </>
  );
}
```

Cada componente replica el HTML de `index.html` con sintaxis JSX:

| Sección HTML (`index.html`) | Componente React | Notas |
|----------------------------|-----------------|-------|
| `<nav class="home-nav">` | `Navbar.tsx` | Botón de tema usa `localStorage` + `data-theme` |
| `<section class="hero">` | `Hero.tsx` | Imágenes con `next/image` |
| `<section class="section-video">` | `VideoSection.tsx` | Mismo placeholder de video |
| `<section class="home-hero">` | `AccesoSection.tsx` | Botón "Solicitar acceso" abre modal |
| `<section class="section-contacto">` | `ContactoForm.tsx` | Llama a `/api/contacto` con `fetch` |
| `<div class="modal-overlay">` | `SolicitudModal.tsx` | Estado React en lugar de classList |
| `<footer class="home-footer">` | `Footer.tsx` | HTML estático |

### 7.4 Dashboard layout con Sidebar (`src/app/(dashboard)/layout.tsx`)

```typescript
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="app-layout">
      <Sidebar role={session.user.role} userPhoto={session.user.fotoPerfil} />
      <div className="main-content">
        <Topbar user={session.user} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
```

`Sidebar.tsx` replica el HTML de `fragments/layout.html` incluyendo:
- Links de navegación con `usePathname()` para el estado activo
- Sección del usuario en el footer del sidebar (foto, nombre, cargo)
- Botón logout que llama a `signOut({ redirectTo: "/login?logout=true" })`
- Toggle dark/light mode

### 7.5 Patrón de página de lista (Server Component)

```typescript
// src/app/(dashboard)/cargos/page.tsx
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function CargosPage() {
  const session = await auth();
  const isAdmin = session?.user.role === "ADMIN";

  const cargos = await prisma.cargo.findMany({
    include: { _count: { select: { usuarios: true } } },
    orderBy: { nombre: "asc" },
  });

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cargos</h1>
        </div>
        {isAdmin && (
          <Link href="/cargos/nuevo" className="btn btn-primary">
            + Nuevo cargo
          </Link>
        )}
      </div>
      {/* tabla de cargos — misma estructura que cargos.html */}
    </div>
  );
}
```

### 7.6 Patrón de formulario de creación (con Server Action)

```typescript
// src/app/(dashboard)/cargos/nuevo/page.tsx
import { crearCargo } from "@/actions/cargo.actions";

export default function NuevoCargo() {
  return (
    <div className="page-content">
      <h1 className="page-title">Nuevo Cargo</h1>
      <form action={crearCargo} className="form-container">
        <div className="form-group">
          <label className="form-label">Nombre *</label>
          <input name="nombre" className="form-control" required maxLength={100} />
        </div>
        <div className="form-group">
          <label className="form-label">Descripción</label>
          <textarea name="descripcion" className="form-control" />
        </div>
        {/* ... resto de campos igual que crear-cargo.html ... */}
        <button type="submit" className="btn btn-primary">Crear cargo</button>
      </form>
    </div>
  );
}
```

### 7.7 Mapeo completo de templates → páginas

| Template Thymeleaf | Página Next.js | Tipo |
|-------------------|---------------|------|
| `index.html` | `(public)/page.tsx` | Server Component |
| `login.html` | `(public)/login/page.tsx` | Client Component |
| `registro.html` | `(public)/registro/page.tsx` | Client Component |
| `acceso-denegado.html` | `acceso-denegado/page.tsx` | Server Component |
| `dashboard.html` | `(dashboard)/dashboard/page.tsx` | Server Component |
| `perfil.html` | `(dashboard)/perfil/page.tsx` | Server + Client |
| `usuarios.html` | `(dashboard)/usuarios/page.tsx` | Server Component |
| `crear-usuario.html` | `(dashboard)/usuarios/nuevo/page.tsx` | Server Component |
| `editar-usuario.html` | `(dashboard)/usuarios/[id]/editar/page.tsx` | Server Component |
| `detalle-usuario.html` | `(dashboard)/usuarios/[id]/page.tsx` | Server Component |
| `cargos.html` | `(dashboard)/cargos/page.tsx` | Server Component |
| `crear-cargo.html` | `(dashboard)/cargos/nuevo/page.tsx` | Server Component |
| `editar-cargo.html` | `(dashboard)/cargos/[id]/editar/page.tsx` | Server Component |
| `detalle-cargo.html` | `(dashboard)/cargos/[id]/page.tsx` | Server Component |
| `proyectos-home.html` | `(dashboard)/proyectos/page.tsx` | Server Component |
| `crear-proyecto.html` | `(dashboard)/proyectos/nuevo/page.tsx` | Server Component |
| `editar-proyecto.html` | `(dashboard)/proyectos/[id]/editar/page.tsx` | Server Component |
| `detalle-proyecto.html` | `(dashboard)/proyectos/[id]/page.tsx` | Server Component |
| `tareas.html` | `(dashboard)/tareas/page.tsx` | Server Component |
| `crear-tarea.html` | `(dashboard)/tareas/nuevo/page.tsx` | Server Component |
| `editar-tarea.html` | `(dashboard)/tareas/[id]/editar/page.tsx` | Server Component |
| `detalle-tarea.html` | `(dashboard)/tareas/[id]/page.tsx` | Server Component |
| `asignaciones.html` | `(dashboard)/asignaciones/page.tsx` | Server + Client |

---

## 8. Fase 6 — Assets estáticos

### 8.1 Copiar imágenes

```bash
# Desde la raíz del proyecto Spring Boot
cp src/main/resources/static/img/Logo-sin-letra.png   alt-next/public/img/
cp src/main/resources/static/img/logo-blanco.png       alt-next/public/img/
cp src/main/resources/static/img/logoficial.png        alt-next/public/img/
cp src/main/resources/static/img/logo-hojas-verdes.png alt-next/public/img/
# Cualquier otra imagen en /static/img/
```

### 8.2 Uso de imágenes en Next.js

Reemplazar `<img th:src="@{/img/logo.png}">` por:

```typescript
import Image from "next/image";

<Image
  src="/img/logo-blanco.png"
  alt="ALT"
  width={34}
  height={34}
  className="logo-dark"
/>
```

### 8.3 `next.config.ts`

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        // Fotos de perfil subidas por usuarios
      },
    ],
  },
};

export default nextConfig;
```

---

## 9. Fase 7 — Deploy en Vercel

### 9.1 Preparar el repositorio

```bash
# Desde la carpeta del proyecto Next.js
git init
git add .
git commit -m "Initial commit — ALT Next.js migration"

# Subir a GitHub/GitLab (Vercel se conecta desde ahí)
git remote add origin https://github.com/tu-usuario/alt-next.git
git push -u origin main
```

### 9.2 Crear proyecto en Vercel

```bash
npm install -g vercel
vercel login
vercel link   # Conectar el directorio al proyecto en Vercel
```

O directo desde `vercel.com` → New Project → Import Git Repository.

### 9.3 Variables de entorno en Vercel

En el dashboard: **Settings → Environment Variables**

| Variable | Valor | Entornos |
|----------|-------|---------|
| `DATABASE_URL` | URL Supabase con pooler puerto **6543** + `?pgbouncer=true` | Production, Preview |
| `DIRECT_URL` | URL Supabase directa puerto **5432** | Production, Preview |
| `AUTH_SECRET` | Resultado de `openssl rand -base64 32` | Todos |
| `NEXTAUTH_URL` | `https://tu-proyecto.vercel.app` | Production |
| `CLOUDINARY_CLOUD_NAME` | Del dashboard de Cloudinary | Todos |
| `CLOUDINARY_API_KEY` | Del dashboard de Cloudinary | Todos |
| `CLOUDINARY_API_SECRET` | Del dashboard de Cloudinary | Todos |
| `RESEND_API_KEY` | Del dashboard de Resend | Todos |
| `RESEND_FROM` | `ALT Forestación <noreply@asamblealastorres.cl>` | Todos |
| `RESEND_ADMIN_EMAIL` | `contacto@asamblealastorres.cl` | Todos |

> **Importante sobre Supabase**: usar el URL del pooler (puerto 6543) en `DATABASE_URL`
> porque Vercel usa funciones serverless que abren muchas conexiones.
> El `DIRECT_URL` (puerto 5432) solo lo usa Prisma para ejecutar migraciones.

### 9.4 Ejecutar migración en producción

```bash
# Una sola vez, antes del primer deploy
npx prisma migrate deploy

# O si usaste db pull (introspección de DB existente):
# No hay nada que hacer, el schema ya está en la DB
```

### 9.5 Deploy

```bash
# Deploy de producción
vercel --prod

# Deploys automáticos: cada push a la rama main se despliega automáticamente
git push origin main
```

### 9.6 Dominio personalizado (opcional)

En Vercel dashboard → Settings → Domains → agregar `tu-dominio.cl`.

---

## 10. Fase 8 — Migración de datos existentes

### Opción A: La DB Supabase ya tiene datos (caso habitual)

```bash
# Conectar Prisma a la DB existente y generar el schema
npx prisma db pull

# Generar el cliente TypeScript
npx prisma generate

# Verificar que las tablas coinciden con el schema
npx prisma studio   # Abre un panel visual en localhost:5555
```

No hay pérdida de datos. Las tablas ya existen con el mismo nombre que los `@Table` de las entidades Java (`usuarios`, `cargos`, `proyectos`, `tareas`).

### Opción B: Empezar la DB desde cero

```bash
# Eliminar todas las tablas y recrear con Prisma
npx prisma migrate reset   # Borra todo y aplica migrations + seed

# O solo aplicar migrations sin borrar:
npx prisma migrate deploy
npx prisma db seed
```

### Compatibilidad de contraseñas

Las contraseñas hasheadas con BCrypt de Spring Boot son **compatibles directamente**
con `bcryptjs` en Node.js. El formato `$2a$` / `$2b$` es el mismo estándar.
Los usuarios existentes pueden hacer login sin resetear contraseñas.

---

## 11. Orden de ejecución y tiempos

| # | Tarea | Tiempo estimado |
|---|-------|----------------|
| 1 | Setup Next.js + instalar dependencias | 30 min |
| 2 | Prisma schema + variables de entorno | 45 min |
| 3 | Conectar a Supabase + `prisma generate` | 15 min |
| 4 | Auth.js config + tipos de sesión | 1 h |
| 5 | Middleware de rutas | 30 min |
| 6 | Root layout + `globals.css` (variables) | 30 min |
| 7 | Landing page (todos los componentes) | 2 h |
| 8 | Login + Registro pages | 1 h |
| 9 | Dashboard layout + Sidebar + Topbar | 1.5 h |
| 10 | Server Actions (cargo, proyecto, tarea, usuario) | 2 h |
| 11 | Pages CRUD — cargos, proyectos, tareas | 2.5 h |
| 12 | Pages CRUD — usuarios (solo ADMIN) | 1 h |
| 13 | Asignaciones page + actions | 1 h |
| 14 | Perfil page + action | 45 min |
| 15 | Upload Cloudinary (API route) | 30 min |
| 16 | Seed + DataInitializer equivalente | 30 min |
| 17 | Deploy Vercel + variables de entorno | 30 min |
| 18 | Testing y correcciones | 1 h |
| **Total** | | **~17 horas** |

---

## 12. Qué no cambia entre stacks

| Elemento | Detalle |
|----------|---------|
| **Base de datos** | Misma PostgreSQL en Supabase, mismas tablas, mismos datos |
| **Contraseñas** | BCrypt es compatible: los usuarios no necesitan resetear su password |
| **Cloudinary** | Misma cuenta, mismas API keys, mismas URLs de imágenes ya subidas |
| **Resend** | Misma cuenta y API key |
| **CSS variables** | Se copian directo a `globals.css`, mismo diseño visual |
| **Lógica de negocio** | ADMIN/MEMBER, reglas de eliminar, registro como MEMBER: todo se mantiene |
| **Diseño visual** | Landing page, sidebar, dark mode, todas las pantallas son idénticas |
| **Dominio/URL** | Se puede apuntar el mismo dominio a Vercel |
| **Credenciales de prueba** | `admin@ctrl.com / Admin123` y `miembro@ctrl.com / Member123` |

---

## Referencias rápidas

```bash
# Comandos más usados durante el desarrollo
npm run dev                    # Servidor local en localhost:3000
npx prisma studio              # Panel visual de la DB
npx prisma migrate dev         # Nueva migración en desarrollo
npx prisma generate            # Regenerar cliente después de cambiar schema
npx prisma db seed             # Ejecutar seed

# Deploy
vercel                         # Preview deploy
vercel --prod                  # Producción
```

```
# Credenciales de prueba
admin@ctrl.com   / Admin123   → rol ADMIN
miembro@ctrl.com / Member123  → rol MEMBER
```
