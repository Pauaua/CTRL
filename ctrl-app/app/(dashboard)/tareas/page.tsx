import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { eliminarTarea } from "@/actions/tarea.actions";
import BtnEliminar from "@/components/ui/BtnEliminar";

const estadoStyle: Record<string, React.CSSProperties> = {
  PENDIENTE:   { color: "var(--color-texto-muted)",      background: "rgba(122,158,126,0.08)", border: "1px solid var(--color-borde)" },
  EN_PROGRESO: { color: "#f57c00",                       background: "rgba(245,124,0,0.12)",   border: "1px solid rgba(245,124,0,0.3)" },
  COMPLETADA:  { color: "var(--color-verde-brillante)",  background: "rgba(106,190,112,0.12)", border: "1px solid rgba(106,190,112,0.3)" },
  CANCELADA:   { color: "var(--color-rojo)",             background: "rgba(192,57,43,0.12)",   border: "1px solid rgba(192,57,43,0.3)" },
};

const prioridadColor: Record<string, string> = {
  ALTA: "var(--color-rojo)",
  MEDIA: "#f57c00",
  BAJA: "var(--color-verde-sage)",
};

export default async function TareasPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const tareas = await prisma.tarea.findMany({
    include: {
      proyecto: { select: { nombre: true } },
      cargo:    { select: { nombre: true } },
      asignaciones: { include: { usuario: { select: { nombre: true, apellido: true } } } },
    },
    orderBy: { id: "desc" },
  });

  return (
    <div style={{ maxWidth: "1000px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>Tareas</h1>
        {isAdmin && <Link href="/tareas/nuevo" style={btnPrimary}>+ Nueva tarea</Link>}
      </div>

      {tareas.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 2rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px" }}>
          <p style={{ color: "var(--color-texto-muted)", fontWeight: 300 }}>No hay tareas registradas aún.</p>
          {isAdmin && <Link href="/tareas/nuevo" style={{ ...btnPrimary, display: "inline-block", marginTop: "1rem" }}>Crear primera tarea</Link>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {tareas.map((t) => {
            const est = estadoStyle[t.estado] ?? estadoStyle.PENDIENTE;
            const asignados = t.asignaciones.map(a => `${a.usuario.nombre} ${a.usuario.apellido}`).join(", ");
            return (
              <div key={t.id} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.25rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-texto)" }}>{t.nombre}</span>
                    <span style={{ fontSize: "0.68rem", fontWeight: 600, padding: "0.15rem 0.5rem", borderRadius: "20px", color: prioridadColor[t.prioridad] }}>{t.prioridad}</span>
                    <span style={{ fontSize: "0.68rem", fontWeight: 500, padding: "0.15rem 0.55rem", borderRadius: "20px", ...est }}>{t.estado.replace("_", " ")}</span>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-texto-muted)", fontWeight: 300, display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <span>📁 {t.proyecto.nombre}</span>
                    {t.cargo && <span>◈ {t.cargo.nombre}</span>}
                    {asignados && <span>👥 {asignados}</span>}
                    {t.fechaLimite && <span>📅 {new Date(t.fechaLimite).toLocaleDateString("es-CL")}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                  <Link href={`/tareas/${t.id}`} style={btnOutline}>Ver</Link>
                  <Link href={`/tareas/${t.id}/editar`} style={btnSecondary}>Editar</Link>
                  {isAdmin && (
                    <BtnEliminar action={eliminarTarea.bind(null, t.id)} mensaje="¿Eliminar esta tarea?" />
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

const btnPrimary: React.CSSProperties  = { padding: "0.55rem 1.1rem", borderRadius: "6px", background: "var(--color-verde-medio)", color: "white", textDecoration: "none", fontSize: "0.85rem", fontWeight: 500, border: "none", cursor: "pointer" };
const btnOutline: React.CSSProperties  = { padding: "0.4rem 0.85rem", borderRadius: "6px", border: "1px solid var(--color-borde-claro)", color: "var(--color-texto-secundario)", textDecoration: "none", fontSize: "0.8rem" };
const btnSecondary: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(41,128,185,0.15)", border: "1px solid rgba(41,128,185,0.3)", color: "#5dade2", textDecoration: "none", fontSize: "0.8rem" };
const btnDanger: React.CSSProperties   = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(192,57,43,0.12)", border: "1px solid rgba(192,57,43,0.3)", color: "var(--color-rojo)", fontSize: "0.8rem", cursor: "pointer" };
