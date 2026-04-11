import { prisma } from "@/lib/prisma";
import CargoForm from "@/app/(dashboard)/cargos/_components/CargoForm";

export default async function Page() {
  const proyectos = await prisma.proyecto.findMany({
    select: { id: true, nombre: true },
    orderBy: { nombre: "asc" },
  });

  return (
    <div style={{ padding: 32, color: "var(--color-texto)" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>
        Nuevo Cargo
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
        <CargoForm proyectos={proyectos} />
      </div>
    </div>
  );
}
