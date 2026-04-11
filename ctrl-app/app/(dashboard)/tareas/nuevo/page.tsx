import { prisma } from "@/lib/prisma";
import TareaForm from "../_components/TareaForm";

export default async function Page() {
  const [proyectos, cargos] = await Promise.all([
    prisma.proyecto.findMany({ select: { id: true, nombre: true }, orderBy: { nombre: "asc" } }),
    prisma.cargo.findMany({ select: { id: true, nombre: true, proyectoId: true }, orderBy: { nombre: "asc" } }),
  ]);

  return <TareaForm proyectos={proyectos} cargos={cargos} />;
}
