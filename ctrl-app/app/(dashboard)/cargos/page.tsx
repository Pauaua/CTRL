import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { eliminarCargo } from "@/actions/cargo.actions";
import BtnEliminar from "@/components/ui/BtnEliminar";

export default async function CargosPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const cargos = await prisma.cargo.findMany({
    include: {
      proyecto: { select: { nombre: true } },
      _count: { select: { miembros: true, tareas: true } },
    },
    orderBy: [{ proyectoId: "asc" }, { nombre: "asc" }],
  });

  return (
    <div style={{ maxWidth: "900px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>Cargos</h1>
        {isAdmin && <Link href="/cargos/nuevo" style={btnPrimary}>+ Nuevo cargo</Link>}
      </div>

      {cargos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 2rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px" }}>
          <p style={{ color: "var(--color-texto-muted)", fontWeight: 300 }}>No hay cargos definidos aún.</p>
          {isAdmin && <Link href="/cargos/nuevo" style={{ ...btnPrimary, display: "inline-block", marginTop: "1rem" }}>Crear primer cargo</Link>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {cargos.map((c) => (
            <div key={c.id} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1.1rem 1.5rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.2rem" }}>{c.nombre}</div>
                <div style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300, display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <span>📁 {c.proyecto.nombre}</span>
                  <span>👥 {c._count.miembros} miembro{c._count.miembros !== 1 ? "s" : ""}</span>
                  <span>✓ {c._count.tareas} tarea{c._count.tareas !== 1 ? "s" : ""}</span>
                  {c.descripcion && <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "280px" }}>{c.descripcion}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                <Link href={`/cargos/${c.id}`} style={btnOutline}>Ver</Link>
                <Link href={`/cargos/${c.id}/editar`} style={btnSecondary}>Editar</Link>
                {isAdmin && (
                  <BtnEliminar action={eliminarCargo.bind(null, c.id)} mensaje="¿Eliminar este cargo?" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const btnPrimary: React.CSSProperties = { padding: "0.55rem 1.1rem", borderRadius: "6px", background: "var(--color-verde-medio)", color: "white", textDecoration: "none", fontSize: "0.85rem", fontWeight: 500, border: "none", cursor: "pointer" };
const btnOutline: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", border: "1px solid var(--color-borde-claro)", color: "var(--color-texto-secundario)", textDecoration: "none", fontSize: "0.8rem" };
const btnSecondary: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(41,128,185,0.15)", border: "1px solid rgba(41,128,185,0.3)", color: "#5dade2", textDecoration: "none", fontSize: "0.8rem" };
const btnDanger: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(192,57,43,0.12)", border: "1px solid rgba(192,57,43,0.3)", color: "var(--color-rojo)", fontSize: "0.8rem", cursor: "pointer" };
