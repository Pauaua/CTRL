"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { crearCargo, editarCargo } from "@/actions/cargo.actions";

type Proyecto = { id: number; nombre: string };

interface Props {
  proyectos: Proyecto[];
  defaults?: { id: number; nombre: string; descripcion: string | null; otros: string | null; proyectoId: number };
}

export default function CargoForm({ proyectos, defaults }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isEdit = !!defaults;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = isEdit ? await editarCargo(defaults!.id, fd) : await crearCargo(fd);
    setLoading(false);
    if (result?.error) setError(result.error);
  }

  return (
    <div style={{ maxWidth: "520px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <button onClick={() => router.back()} style={backBtn}>← Volver</button>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>
          {isEdit ? "Editar cargo" : "Nuevo cargo"}
        </h1>
      </div>

      {error && <div style={errorBox}>{error}</div>}

      <form onSubmit={handleSubmit} style={formStyle}>
        <div>
          <label style={labelStyle}>Proyecto</label>
          <select name="proyectoId" required defaultValue={defaults?.proyectoId ?? ""} style={inputStyle}
            disabled={isEdit}>
            <option value="">— Selecciona un proyecto —</option>
            {proyectos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
          {/* En modo edición mandamos el proyectoId como hidden ya que el select está disabled */}
          {isEdit && <input type="hidden" name="proyectoId" value={defaults!.proyectoId} />}
        </div>

        <Field name="nombre" label="Nombre del cargo" required defaultValue={defaults?.nombre} />
        <Field name="descripcion" label="Descripción" textarea defaultValue={defaults?.descripcion ?? ""} />
        <Field name="otros" label="Otros (notas adicionales)" textarea defaultValue={defaults?.otros ?? ""} />

        <button type="submit" disabled={loading} style={submitBtn(loading)}>
          {loading ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear cargo"}
        </button>
      </form>
    </div>
  );
}

function Field({ name, label, required, defaultValue, textarea }: {
  name: string; label: string; required?: boolean; defaultValue?: string; textarea?: boolean;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {textarea
        ? <textarea name={name} defaultValue={defaultValue} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
        : <input name={name} required={required} defaultValue={defaultValue} style={inputStyle} />}
    </div>
  );
}

const formStyle: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "1.1rem" };
const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--color-texto-secundario)", marginBottom: "0.35rem" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "0.65rem 0.9rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "6px", color: "var(--color-texto)", fontSize: "0.875rem", outline: "none" };
const errorBox: React.CSSProperties = { padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", color: "var(--color-rojo)", fontSize: "0.85rem" };
const backBtn: React.CSSProperties = { background: "none", border: "none", color: "var(--color-texto-muted)", cursor: "pointer", fontSize: "0.85rem", padding: 0 };
const submitBtn = (loading: boolean): React.CSSProperties => ({ padding: "0.75rem", borderRadius: "8px", background: loading ? "var(--color-verde-oscuro)" : "var(--color-verde-medio)", color: "white", border: "none", fontWeight: 500, fontSize: "0.9rem", cursor: loading ? "not-allowed" : "pointer", marginTop: "0.5rem" });
