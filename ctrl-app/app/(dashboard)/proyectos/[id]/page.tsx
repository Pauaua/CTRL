import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { eliminarProyecto } from "@/actions/proyecto.actions";

function estadoBadgeStyle(estado: string): React.CSSProperties {
  const map: Record<string, string> = {
    INICIAL: "#607d8b",
    EN_PROGRESO: "#f57c00",
    COMPLETADO: "var(--color-verde-brillante)",
    CANCELADO: "var(--color-rojo)",
  };
  return {
    backgroundColor: map[estado] ?? "var(--color-texto-muted)",
    color: "#fff",
    padding: "2px 10px",
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
    display: "inline-block",
  };
}

function prioridadBadgeStyle(prioridad: string): React.CSSProperties {
  const map: Record<string, string> = {
    ALTA: "var(--color-rojo)",
    MEDIA: "#f57c00",
    BAJA: "var(--color-verde-sage)",
  };
  return {
    backgroundColor: map[prioridad] ?? "var(--color-texto-muted)",
    color: "#fff",
    padding: "2px 8px",
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 600,
    display: "inline-block",
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);

  const proyecto = await prisma.proyecto.findUnique({
    where: { id: numId },
    include: {
      personaACargo: true,
      miembros: {
        include: {
          usuario: true,
          cargo: true,
        },
      },
      tareas: {
        include: {
          cargo: true,
          asignaciones: {
            include: { usuario: true },
          },
        },
      },
      cargos: true,
    },
  });

  if (!proyecto) notFound();

  const eliminarAction = eliminarProyecto.bind(null, numId);

  return (
    <div style={{ padding: 32, color: "var(--color-texto)" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 32,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
          {proyecto.nombre}
        </h1>
        <span style={estadoBadgeStyle(proyecto.estado)}>{proyecto.estado}</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <Link
            href={`/proyectos/${proyecto.id}/editar`}
            style={{
              padding: "8px 16px",
              borderRadius: 6,
              backgroundColor: "var(--color-verde-medio)",
              color: "#fff",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Editar
          </Link>
          <form action={eliminarAction}>
            <button
              type="submit"
              style={{
                padding: "8px 16px",
                borderRadius: 6,
                backgroundColor: "var(--color-rojo)",
                color: "#fff",
                border: "none",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Eliminar
            </button>
          </form>
        </div>
      </div>

      {/* Info */}
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-borde)",
          borderRadius: 8,
          padding: 24,
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 0 }}>
          Información
        </h2>
        {proyecto.descripcion && (
          <p style={{ margin: "0 0 12px", color: "var(--color-texto-secundario)" }}>
            {proyecto.descripcion}
          </p>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <span
              style={{ fontSize: 12, color: "var(--color-texto-muted)", display: "block" }}
            >
              Ubicación
            </span>
            <span>{proyecto.ubicacion ?? "—"}</span>
          </div>
          <div>
            <span
              style={{ fontSize: 12, color: "var(--color-texto-muted)", display: "block" }}
            >
              Persona a cargo
            </span>
            <span>
              {proyecto.personaACargo
                ? `${proyecto.personaACargo.nombre} ${proyecto.personaACargo.apellido}`
                : "—"}
            </span>
          </div>
          <div>
            <span
              style={{ fontSize: 12, color: "var(--color-texto-muted)", display: "block" }}
            >
              Fecha inicio
            </span>
            <span>
              {proyecto.fechaInicio
                ? new Date(proyecto.fechaInicio).toLocaleDateString("es")
                : "—"}
            </span>
          </div>
          <div>
            <span
              style={{ fontSize: 12, color: "var(--color-texto-muted)", display: "block" }}
            >
              Fecha fin
            </span>
            <span>
              {proyecto.fechaFin
                ? new Date(proyecto.fechaFin).toLocaleDateString("es")
                : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Equipo */}
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-borde)",
          borderRadius: 8,
          padding: 24,
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 0 }}>
          Equipo ({proyecto.miembros.length})
        </h2>
        {proyecto.miembros.length === 0 ? (
          <p style={{ color: "var(--color-texto-muted)" }}>Sin miembros asignados.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {proyecto.miembros.map((m) => (
              <li
                key={m.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 0",
                  borderBottom: "1px solid var(--color-borde-claro)",
                }}
              >
                <Link
                  href={`/usuarios/${m.usuarioId}`}
                  style={{ color: "var(--color-verde-medio)", textDecoration: "none", fontWeight: 600 }}
                >
                  {m.usuario.nombre} {m.usuario.apellido}
                </Link>
                {m.cargo && (
                  <span
                    style={{
                      fontSize: 12,
                      backgroundColor: "var(--color-verde-sage)",
                      color: "#fff",
                      padding: "2px 8px",
                      borderRadius: 12,
                    }}
                  >
                    {m.cargo.nombre}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Tareas */}
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-borde)",
          borderRadius: 8,
          padding: 24,
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 0 }}>
          Tareas ({proyecto.tareas.length})
        </h2>
        {proyecto.tareas.length === 0 ? (
          <p style={{ color: "var(--color-texto-muted)" }}>Sin tareas registradas.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {proyecto.tareas.map((t) => (
              <li
                key={t.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 0",
                  borderBottom: "1px solid var(--color-borde-claro)",
                  flexWrap: "wrap",
                }}
              >
                <Link
                  href={`/tareas/${t.id}`}
                  style={{ color: "var(--color-verde-medio)", textDecoration: "none", fontWeight: 600, flex: 1 }}
                >
                  {t.nombre}
                </Link>
                <span style={prioridadBadgeStyle(t.prioridad)}>{t.prioridad}</span>
                <span style={estadoBadgeStyle(t.estado)}>{t.estado}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
