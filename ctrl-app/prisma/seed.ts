import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // ── Usuarios ──────────────────────────────────────────────────────────────
  const admin = await prisma.usuario.upsert({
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
    },
  });

  const miembro = await prisma.usuario.upsert({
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
    },
  });

  // ── Proyecto de ejemplo ───────────────────────────────────────────────────
  const proyecto = await prisma.proyecto.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Forestación Cerro Las Torres",
      descripcion: "Proyecto de reforestación nativa en la ladera norte del cerro",
      ubicacion: "Cerro Las Torres, Región Metropolitana",
      fechaInicio: new Date("2025-03-01"),
      fechaFin: new Date("2025-12-31"),
      estado: "EN_PROGRESO",
      personaACargoId: admin.id,
    },
  });

  // ── Cargos del proyecto (cargo es específico por proyecto) ────────────────
  const cargoCoord = await prisma.cargo.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Coordinador General",
      descripcion: "Coordina y supervisa todas las actividades del proyecto",
      otros: "Requiere disponibilidad completa los fines de semana",
      proyectoId: proyecto.id,
    },
  });

  const cargoMiembro = await prisma.cargo.upsert({
    where: { id: 2 },
    update: {},
    create: {
      nombre: "Miembro de Campo",
      descripcion: "Ejecuta actividades operativas en terreno",
      proyectoId: proyecto.id,
    },
  });

  // ── Membresías en el proyecto (usuario + proyecto + cargo) ────────────────
  await prisma.proyectoMiembro.upsert({
    where: { usuarioId_proyectoId: { usuarioId: admin.id, proyectoId: proyecto.id } },
    update: {},
    create: {
      usuarioId: admin.id,
      proyectoId: proyecto.id,
      cargoId: cargoCoord.id,
    },
  });

  await prisma.proyectoMiembro.upsert({
    where: { usuarioId_proyectoId: { usuarioId: miembro.id, proyectoId: proyecto.id } },
    update: {},
    create: {
      usuarioId: miembro.id,
      proyectoId: proyecto.id,
      cargoId: cargoMiembro.id,
    },
  });

  // ── Tareas del proyecto ───────────────────────────────────────────────────
  const tarea1 = await prisma.tarea.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Preparación del terreno",
      descripcion: "Limpieza y preparación del suelo para la siembra",
      actividadesARealizar: "Remoción de malezas, análisis de suelo, demarcación de zonas",
      estado: "EN_PROGRESO",
      prioridad: "ALTA",
      fechaLimite: new Date("2025-04-30"),
      proyectoId: proyecto.id,
      cargoId: cargoMiembro.id,
    },
  });

  const tarea2 = await prisma.tarea.upsert({
    where: { id: 2 },
    update: {},
    create: {
      nombre: "Siembra de especies nativas",
      descripcion: "Plantación de quillay, litre y peumo",
      actividadesARealizar: "Apertura de hoyos, instalación de plantas, riego inicial",
      estado: "PENDIENTE",
      prioridad: "ALTA",
      fechaLimite: new Date("2025-06-30"),
      proyectoId: proyecto.id,
      cargoId: cargoMiembro.id,
    },
  });

  // ── Asignaciones de tareas a usuarios ────────────────────────────────────
  await prisma.tareaAsignacion.upsert({
    where: { tareaId_usuarioId: { tareaId: tarea1.id, usuarioId: miembro.id } },
    update: {},
    create: { tareaId: tarea1.id, usuarioId: miembro.id },
  });

  await prisma.tareaAsignacion.upsert({
    where: { tareaId_usuarioId: { tareaId: tarea1.id, usuarioId: admin.id } },
    update: {},
    create: { tareaId: tarea1.id, usuarioId: admin.id },
  });

  await prisma.tareaAsignacion.upsert({
    where: { tareaId_usuarioId: { tareaId: tarea2.id, usuarioId: miembro.id } },
    update: {},
    create: { tareaId: tarea2.id, usuarioId: miembro.id },
  });

  console.log("✓ Seed completado");
  console.log("  admin@ctrl.com  / Admin123");
  console.log("  miembro@ctrl.com / Member123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
