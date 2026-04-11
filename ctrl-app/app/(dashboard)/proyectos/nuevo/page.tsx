import { prisma } from "@/lib/prisma";
import ProyectoForm from "@/app/(dashboard)/proyectos/_components/ProyectoForm";

export default async function Page() {
  const usuarios = await prisma.usuario.findMany({
    where: { estado: "ACTIVO" },
    select: { id: true, nombre: true, apellido: true },
    orderBy: { nombre: "asc" },
  });

  return (
    <div style={{ padding: 32, color: "var(--color-texto)" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>
        Nuevo Proyecto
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
        <ProyectoForm usuarios={usuarios} />
      </div>
    </div>
  );
}
