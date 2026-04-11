import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { eliminarTarea } from "@/actions/tarea.actions";
import { desasignarUsuarioDeTarea } from "@/actions/asignacion.actions";
import BtnEliminar from "@/components/ui/BtnEliminar";

const estadoStyle: Record<string, React.CSSProperties> = {
  PENDIENTE:   { color: "var(--color-texto-muted)",      background: "rgba(122,158,126,0.08)", border: "1px solid var(--color-borde)" },
  EN_PROGRESO: { color: "#f57c00",                       background: "rgba(245,124,0,0.12)",   border: "1px solid rgba(245,124,0,0.3)" },
  COMPLETADA:  { color: "var(--color-verde-brillante)",  background: "rgba(106,190,112,0.12)", border: "1px solid rgba(106,190,112,0.3)" },
  CANCELADA:   { color: "var(--color-rojo)",             background: "rgba(192,57,43,0.12)",   border: "1px solid rgba(192,57,43,0.3)" },
};

const prioridadColor: Record<string, string> = { ALTA: "var(--color-rojo)", MEDIA: "#f57c00", BAJA: "var(--color-verde-sage)" };

export default async function TareaDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const tarea = await prisma.tarea.findUnique({
    where: { id: parseInt(id) },
    include: {
      proyecto: { select: { id: true, nombre: true } },
      cargo:    { select: { nombre: true } },
      asignaciones: { include: { usuario: { select: { id: true, nombre: true, apellido: true, fotoPerfil: true } } } },
    },
  });

  if (!tarea) notFound();

  const est = estadoStyle[tarea.estado] ?? estadoStyle.PENDIENTE;

  return (
    <div style={{ maxWidth: "720px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", gap: "1rem", flexWrap: "wrap" }}>
        <div>
          <Link href="/tareas" style={{ fontSize: "0.8rem", color: "var(--color-texto-muted)", textDecoration: "none" }}>← Tareas</Link>
          <h1 style={{ fontSize: "1.35rem", fontWeight: 600, color: "var(--color-texto)", marginTop: "0.4rem", marginBottom: "0.5rem" }}>
            {tarea.nombre}
          </h1>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 500, padding: "0.2rem 0.65rem", borderRadius: "20px", ...est }}>
              {tarea.estado.replace("_", " ")}
            </span>
            <span style={{ fontSize: "0.72rem", fontWeight: 600, color: prioridadColor[tarea.prioridad], padding: "0.2rem 0.5rem" }}>
              {tarea.prioridad}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Link href={`/tareas/${tarea.id}/editar`} style={btnSecondary}>Editar</Link>
          {isAdmin && (
            <BtnEliminar action={eliminarTarea.bind(null, tarea.id)} mensaje="¿Eliminar esta tarea?" />
          )}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        {/* Contexto */}
        <Section title="Contexto">
          <InfoRow label="Proyecto" value={<Link href={`/proyectos/${tarea.proyecto.id}`} style={{ color: "var(--color-verde-sage)", textDecoration: "none" }}>{tarea.proyecto.nombre}</Link>} />
          {tarea.cargo && <InfoRow label="Cargo responsable" value={tarea.cargo.nombre} />}
          {tarea.fechaLimite && <InfoRow label="Fecha límite" value={new Date(tarea.fechaLimite).toLocaleDateString("es-CL")} />}
        </Section>

        {/* Descripción */}
        {(tarea.descripcion || tarea.actividadesARealizar) && (
          <Section title="Detalle">
            {tarea.descripcion && <InfoRow label="Descripción" value={tarea.descripcion} />}
            {tarea.actividadesARealizar && <InfoRow label="Actividades" value={tarea.actividadesARealizar} />}
          </Section>
        )}

        {/* Asignados */}
        <Section title={`Asignados (${tarea.asignaciones.length})`}>
          {tarea.asignaciones.length === 0 ? (
            <p style={{ color: "var(--color-texto-muted)", fontSize: "0.82rem", fontWeight: 300 }}>Sin usuarios asignados.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {tarea.asignaciones.map((a) => (
                <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.65rem 1rem", background: "var(--color-surface-raised)", borderRadius: "6px" }}>
                  <span style={{ fontSize: "0.875rem", color: "var(--color-texto)" }}>
                    {a.usuario.nombre} {a.usuario.apellido}
                  </span>
                  {isAdmin && (
                    <form action={desasignarUsuarioDeTarea.bind(null, tarea.id, a.usuario.id)}>
                      <button type="submit" style={{ background: "none", border: "none", color: "var(--color-rojo)", cursor: "pointer", fontSize: "0.78rem" }}>
                        Quitar
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1.25rem" }}>
      <h2 style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-texto-muted)", marginBottom: "0.9rem" }}>{title}</h2>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.5rem" }}>
      <span style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300, minWidth: "110px", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: "0.82rem", color: "var(--color-texto)" }}>{value}</span>
    </div>
  );
}

const btnSecondary: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(41,128,185,0.15)", border: "1px solid rgba(41,128,185,0.3)", color: "#5dade2", textDecoration: "none", fontSize: "0.8rem" };
const btnDanger: React.CSSProperties   = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(192,57,43,0.12)", border: "1px solid rgba(192,57,43,0.3)", color: "var(--color-rojo)", fontSize: "0.8rem", cursor: "pointer" };
