import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { eliminarCargo } from "@/actions/cargo.actions";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);

  const cargo = await prisma.cargo.findUnique({
    where: { id: numId },
    include: {
      proyecto: true,
      miembros: {
        include: { usuario: true },
      },
      tareas: {
        include: {
          asignaciones: {
            include: { usuario: true },
          },
        },
      },
    },
  });

  if (!cargo) notFound();

  const eliminarAction = eliminarCargo.bind(null, numId);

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
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
            {cargo.nombre}
          </h1>
          {cargo.proyecto && (
            <Link
              href={`/proyectos/${cargo.proyecto.id}`}
              style={{
                fontSize: 14,
                color: "var(--color-verde-medio)",
                textDecoration: "none",
              }}
            >
              {cargo.proyecto.nombre}
            </Link>
          )}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <Link
            href={`/cargos/${cargo.id}/editar`}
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
        {cargo.descripcion && (
          <div style={{ marginBottom: 12 }}>
            <span
              style={{ fontSize: 12, color: "var(--color-texto-muted)", display: "block" }}
            >
              Descripción
            </span>
            <p style={{ margin: 0, color: "var(--color-texto-secundario)" }}>
              {cargo.descripcion}
            </p>
          </div>
        )}
        {cargo.otros && (
          <div>
            <span
              style={{ fontSize: 12, color: "var(--color-texto-muted)", display: "block" }}
            >
              Otros
            </span>
            <p style={{ margin: 0, color: "var(--color-texto-secundario)" }}>
              {cargo.otros}
            </p>
          </div>
        )}
      </div>

      {/* Miembros */}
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
          Miembros ({cargo.miembros.length})
        </h2>
        {cargo.miembros.length === 0 ? (
          <p style={{ color: "var(--color-texto-muted)" }}>
            Sin miembros asignados.
          </p>
        ) : (
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {cargo.miembros.map((m) => (
              <li
                key={m.id}
                style={{
                  padding: "8px 0",
                  borderBottom: "1px solid var(--color-borde-claro)",
                }}
              >
                <Link
                  href={`/usuarios/${m.usuarioId}`}
                  style={{
                    color: "var(--color-verde-medio)",
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                >
                  {m.usuario.nombre} {m.usuario.apellido}
                </Link>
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
          Tareas ({cargo.tareas.length})
        </h2>
        {cargo.tareas.length === 0 ? (
          <p style={{ color: "var(--color-texto-muted)" }}>
            Sin tareas registradas.
          </p>
        ) : (
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {cargo.tareas.map((t) => (
              <li
                key={t.id}
                style={{
                  padding: "8px 0",
                  borderBottom: "1px solid var(--color-borde-claro)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <Link
                  href={`/tareas/${t.id}`}
                  style={{
                    color: "var(--color-verde-medio)",
                    textDecoration: "none",
                    fontWeight: 600,
                    flex: 1,
                  }}
                >
                  {t.nombre}
                </Link>
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--color-texto-muted)",
                  }}
                >
                  {t.asignaciones.length} asignado(s)
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
