import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { eliminarProyecto } from "@/actions/proyecto.actions";
import BtnEliminar from "@/components/ui/BtnEliminar";

const estadoBadge: Record<string, { label: string; color: string; bg: string }> = {
  INICIAL:     { label: "Inicial",     color: "#607d8b", bg: "rgba(96,125,139,0.15)" },
  EN_PROGRESO: { label: "En progreso", color: "#f57c00", bg: "rgba(245,124,0,0.15)" },
  COMPLETADO:  { label: "Completado",  color: "var(--color-verde-brillante)", bg: "rgba(106,190,112,0.12)" },
  CANCELADO:   { label: "Cancelado",   color: "var(--color-rojo)", bg: "rgba(192,57,43,0.12)" },
};

export default async function ProyectosPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const proyectos = await prisma.proyecto.findMany({
    include: { personaACargo: { select: { nombre: true, apellido: true } } },
    orderBy: { id: "desc" },
  });

  return (
    <div style={{ maxWidth: "1000px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>Proyectos</h1>
        {isAdmin && <Link href="/proyectos/nuevo" style={btnPrimary}>+ Nuevo proyecto</Link>}
      </div>

      {proyectos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 2rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>🌱</div>
          <p style={{ color: "var(--color-texto-muted)", fontWeight: 300 }}>No hay proyectos registrados aún.</p>
          {isAdmin && <Link href="/proyectos/nuevo" style={{ ...btnPrimary, display: "inline-block", marginTop: "1rem" }}>Crear primer proyecto</Link>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {proyectos.map((p) => {
            const badge = estadoBadge[p.estado] ?? estadoBadge.INICIAL;
            return (
              <div key={p.id} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.3rem" }}>
                    <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--color-texto)" }}>{p.nombre}</span>
                    <span style={{ fontSize: "0.7rem", fontWeight: 600, padding: "0.2rem 0.6rem", borderRadius: "20px", color: badge.color, background: badge.bg }}>{badge.label}</span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300, display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
                    {p.ubicacion && <span>📍 {p.ubicacion}</span>}
                    {p.personaACargo && <span>👤 {p.personaACargo.nombre} {p.personaACargo.apellido}</span>}
                    {p.fechaInicio && <span>Inicio: {new Date(p.fechaInicio).toLocaleDateString("es-CL")}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                  <Link href={`/proyectos/${p.id}`} style={btnOutline}>Ver</Link>
                  <Link href={`/proyectos/${p.id}/editar`} style={btnSecondary}>Editar</Link>
                  {isAdmin && (
                    <BtnEliminar action={eliminarProyecto.bind(null, p.id)} mensaje="¿Eliminar este proyecto?" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const btnPrimary: React.CSSProperties = { padding: "0.55rem 1.1rem", borderRadius: "6px", background: "var(--color-verde-medio)", color: "white", textDecoration: "none", fontSize: "0.85rem", fontWeight: 500, border: "none", cursor: "pointer" };
const btnOutline: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", border: "1px solid var(--color-borde-claro)", color: "var(--color-texto-secundario)", textDecoration: "none", fontSize: "0.8rem" };
const btnSecondary: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(41,128,185,0.15)", border: "1px solid rgba(41,128,185,0.3)", color: "#5dade2", textDecoration: "none", fontSize: "0.8rem" };
const btnDanger: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(192,57,43,0.12)", border: "1px solid rgba(192,57,43,0.3)", color: "var(--color-rojo)", fontSize: "0.8rem", cursor: "pointer" };
