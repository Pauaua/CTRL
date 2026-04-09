import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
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
