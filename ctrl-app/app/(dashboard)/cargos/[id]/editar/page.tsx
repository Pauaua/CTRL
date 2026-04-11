import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import CargoForm from "@/app/(dashboard)/cargos/_components/CargoForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [cargo, proyectos] = await Promise.all([
    prisma.cargo.findUnique({ where: { id: parseInt(id) } }),
    prisma.proyecto.findMany({ select: { id: true, nombre: true }, orderBy: { nombre: "asc" } }),
  ]);

  if (!cargo) notFound();

  return <CargoForm proyectos={proyectos} defaults={cargo} />;
}
