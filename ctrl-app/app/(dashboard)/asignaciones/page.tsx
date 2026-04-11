import { prisma } from "@/lib/prisma";
import AsignacionesClient from "./_components/AsignacionesClient";

export default async function AsignacionesPage() {
  const [proyectos, usuarios, cargos] = await Promise.all([
    prisma.proyecto.findMany({
      include: {
        miembros: {
          include: {
            usuario: { select: { nombre: true, apellido: true } },
            cargo:   { select: { nombre: true } },
          },
        },
      },
      orderBy: { nombre: "asc" },
    }),
    prisma.usuario.findMany({
      where: { estado: "ACTIVO" },
      select: { id: true, nombre: true, apellido: true },
      orderBy: { nombre: "asc" },
    }),
    prisma.cargo.findMany({
      select: { id: true, nombre: true, proyectoId: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  return <AsignacionesClient proyectos={proyectos} usuarios={usuarios} cargos={cargos} />;
}
