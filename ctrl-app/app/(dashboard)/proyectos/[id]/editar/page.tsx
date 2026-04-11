import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProyectoForm from "@/app/(dashboard)/proyectos/_components/ProyectoForm";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);

  const [proyecto, usuarios] = await Promise.all([
    prisma.proyecto.findUnique({ where: { id: numId } }),
    prisma.usuario.findMany({
      where: { estado: "ACTIVO" },
      select: { id: true, nombre: true, apellido: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  if (!proyecto) notFound();

  const defaults = {
    id: proyecto.id,
    nombre: proyecto.nombre,
    descripcion: proyecto.descripcion,
    ubicacion: proyecto.ubicacion,
    fechaInicio: proyecto.fechaInicio as Date | null,
    fechaFin: proyecto.fechaFin as Date | null,
    estado: proyecto.estado,
    personaACargoId: proyecto.personaACargoId as number | null,
  };

  return (
    <div style={{ padding: 32, color: "var(--color-texto)" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>
        Editar Proyecto
      </h1>
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-borde)",
          borderRadius: 8,
          padding: 24,
          maxWidth: 640,
        }}
      >
        <ProyectoForm usuarios={usuarios} defaults={defaults} />
      </div>
    </div>
  );
}
