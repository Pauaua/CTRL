"use client";

import { useState } from "react";
import { asignarMiembro, desasignarMiembro } from "@/actions/asignacion.actions";

type Miembro = {
  id: number;
  usuarioId: number;
  usuario: { nombre: string; apellido: string };
  cargoId: number | null;
  cargo: { nombre: string } | null;
};

type Proyecto = {
  id: number;
  nombre: string;
  estado: string;
  miembros: Miembro[];
};

type Usuario = { id: number; nombre: string; apellido: string };
type Cargo   = { id: number; nombre: string; proyectoId: number };

interface Props {
  proyectos: Proyecto[];
  usuarios:  Usuario[];
  cargos:    Cargo[];
}

export default function AsignacionesClient({ proyectos, usuarios, cargos }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError]     = useState<string | null>(null);

  async function handleAsignar(e: React.FormEvent<HTMLFormElement>, proyectoId: number) {
    e.preventDefault();
    setError(null);
    setLoading(`add-${proyectoId}`);
    const fd = new FormData(e.currentTarget);
    fd.set("proyectoId", String(proyectoId));
    const res = await asignarMiembro(fd);
    setLoading(null);
    if (res?.error) setError(res.error);
    else (e.target as HTMLFormElement).reset();
  }

  async function handleDesasignar(usuarioId: number, proyectoId: number) {
    setError(null);
    setLoading(`del-${usuarioId}-${proyectoId}`);
    await desasignarMiembro(usuarioId, proyectoId);
    setLoading(null);
  }

  return (
    <div style={{ maxWidth: "860px" }}>
      <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.4rem" }}>
        Asignaciones
      </h1>
      <p style={{ fontSize: "0.82rem", color: "var(--color-texto-muted)", fontWeight: 300, marginBottom: "2rem" }}>
        Gestiona los miembros de cada proyecto y el cargo que desempeñan.
      </p>

      {error && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", color: "var(--color-rojo)", fontSize: "0.85rem" }}>
          {error}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {proyectos.map((p) => {
          const cargosProy = cargos.filter((c) => c.proyectoId === p.id);
          const miembrosIds = new Set(p.miembros.map((m) => m.usuarioId));
          const usuariosDisponibles = usuarios.filter((u) => !miembrosIds.has(u.id));

          return (
            <div key={p.id} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", overflow: "hidden" }}>
              {/* Header proyecto */}
              <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--color-borde)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontWeight: 600, color: "var(--color-texto)", fontSize: "0.95rem" }}>{p.nombre}</span>
                  <span style={{ marginLeft: "0.75rem", fontSize: "0.7rem", color: "var(--color-texto-muted)" }}>{p.estado}</span>
                </div>
                <span style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)" }}>
                  {p.miembros.length} miembro{p.miembros.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div style={{ padding: "1.1rem 1.25rem" }}>
                {/* Miembros actuales */}
                {p.miembros.length > 0 && (
                  <div style={{ marginBottom: "1.1rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {p.miembros.map((m) => (
                      <div key={m.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.55rem 0.9rem", background: "var(--color-surface-raised)", borderRadius: "6px" }}>
                        <span style={{ fontSize: "0.875rem", color: "var(--color-texto)", flex: 1 }}>
                          {m.usuario.nombre} {m.usuario.apellido}
                        </span>
                        {m.cargo && (
                          <span style={{ fontSize: "0.72rem", color: "var(--color-verde-sage)", background: "rgba(122,171,128,0.1)", padding: "0.15rem 0.55rem", borderRadius: "4px" }}>
                            {m.cargo.nombre}
                          </span>
                        )}
                        <button
                          onClick={() => handleDesasignar(m.usuarioId, p.id)}
                          disabled={loading === `del-${m.usuarioId}-${p.id}`}
                          style={{ background: "none", border: "none", color: "var(--color-rojo)", cursor: "pointer", fontSize: "0.78rem", opacity: loading === `del-${m.usuarioId}-${p.id}` ? 0.5 : 1 }}
                        >
                          Quitar
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Formulario agregar */}
                {usuariosDisponibles.length > 0 ? (
                  <form onSubmit={(e) => handleAsignar(e, p.id)}
                    style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div style={{ flex: "1 1 180px" }}>
                      <label style={labelStyle}>Usuario</label>
                      <select name="usuarioId" required style={selectStyle}>
                        <option value="">— Seleccionar —</option>
                        {usuariosDisponibles.map((u) => (
                          <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ flex: "1 1 160px" }}>
                      <label style={labelStyle}>Cargo (opcional)</label>
                      <select name="cargoId" style={selectStyle}>
                        <option value="">— Sin cargo —</option>
                        {cargosProy.map((c) => (
                          <option key={c.id} value={c.id}>{c.nombre}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={loading === `add-${p.id}`}
                      style={{ padding: "0.6rem 1.1rem", borderRadius: "6px", background: "var(--color-verde-medio)", color: "white", border: "none", fontWeight: 500, fontSize: "0.85rem", cursor: loading === `add-${p.id}` ? "not-allowed" : "pointer", flexShrink: 0 }}
                    >
                      {loading === `add-${p.id}` ? "..." : "Agregar"}
                    </button>
                  </form>
                ) : (
                  <p style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300 }}>
                    Todos los usuarios ya están asignados a este proyecto.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties  = { display: "block", fontSize: "0.75rem", fontWeight: 500, color: "var(--color-texto-secundario)", marginBottom: "0.3rem" };
const selectStyle: React.CSSProperties = { width: "100%", padding: "0.6rem 0.8rem", background: "var(--color-bg)", border: "1px solid var(--color-borde)", borderRadius: "6px", color: "var(--color-texto)", fontSize: "0.85rem", outline: "none" };
