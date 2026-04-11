import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import TareaForm from "@/app/(dashboard)/tareas/_components/TareaForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [tarea, proyectos, cargos] = await Promise.all([
    prisma.tarea.findUnique({ where: { id: parseInt(id) } }),
    prisma.proyecto.findMany({ select: { id: true, nombre: true }, orderBy: { nombre: "asc" } }),
    prisma.cargo.findMany({ select: { id: true, nombre: true, proyectoId: true }, orderBy: { nombre: "asc" } }),
  ]);

  if (!tarea) notFound();

  return <TareaForm proyectos={proyectos} cargos={cargos} defaults={tarea} />;
}
