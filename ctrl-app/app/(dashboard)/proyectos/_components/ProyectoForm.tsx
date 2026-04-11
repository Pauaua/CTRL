"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { crearProyecto, editarProyecto } from "@/actions/proyecto.actions";

type Usuario = { id: number; nombre: string; apellido: string };

interface Props {
  usuarios: Usuario[];
  defaults?: {
    id: number;
    nombre: string;
    descripcion: string | null;
    ubicacion: string | null;
    fechaInicio: Date | null;
    fechaFin: Date | null;
    estado: string;
    personaACargoId: number | null;
  };
}

export default function ProyectoForm({ usuarios, defaults }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isEdit = !!defaults;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = isEdit
      ? await editarProyecto(defaults!.id, fd)
      : await crearProyecto(fd);
    setLoading(false);
    if (result?.error) setError(result.error);
  }

  const toDateInput = (d: Date | null) =>
    d ? new Date(d).toISOString().split("T")[0] : "";

  return (
    <div style={{ maxWidth: "600px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <button onClick={() => router.back()} style={backBtn}>← Volver</button>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>
          {isEdit ? "Editar proyecto" : "Nuevo proyecto"}
        </h1>
      </div>

      {error && <div style={errorBox}>{error}</div>}

      <form onSubmit={handleSubmit} style={formStyle}>
        <Field name="nombre" label="Nombre del proyecto" required defaultValue={defaults?.nombre} />
        <Field name="descripcion" label="Descripción" textarea defaultValue={defaults?.descripcion ?? ""} />
        <Field name="ubicacion" label="Ubicación" defaultValue={defaults?.ubicacion ?? ""} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <Field name="fechaInicio" label="Fecha inicio" type="date" defaultValue={toDateInput(defaults?.fechaInicio ?? null)} />
          <Field name="fechaFin" label="Fecha fin" type="date" defaultValue={toDateInput(defaults?.fechaFin ?? null)} />
        </div>

        <div>
          <label style={labelStyle}>Estado</label>
          <select name="estado" defaultValue={defaults?.estado ?? "INICIAL"} style={inputStyle}>
            <option value="INICIAL">Inicial</option>
            <option value="EN_PROGRESO">En progreso</option>
            <option value="COMPLETADO">Completado</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
        </div>

        <div>
          <label style={labelStyle}>Persona a cargo (opcional)</label>
          <select name="personaACargoId" defaultValue={defaults?.personaACargoId ?? ""} style={inputStyle}>
            <option value="">— Sin asignar —</option>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={loading} style={submitBtn(loading)}>
          {loading ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear proyecto"}
        </button>
      </form>
    </div>
  );
}

function Field({ name, label, required, defaultValue, type = "text", textarea }: {
  name: string; label: string; required?: boolean; defaultValue?: string;
  type?: string; textarea?: boolean;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {textarea
        ? <textarea name={name} defaultValue={defaultValue} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
        : <input name={name} type={type} required={required} defaultValue={defaultValue} style={inputStyle} />}
    </div>
  );
}

const formStyle: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "1.1rem" };
const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--color-texto-secundario)", marginBottom: "0.35rem" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "0.65rem 0.9rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "6px", color: "var(--color-texto)", fontSize: "0.875rem", outline: "none" };
const errorBox: React.CSSProperties = { padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", color: "var(--color-rojo)", fontSize: "0.85rem" };
const backBtn: React.CSSProperties = { background: "none", border: "none", color: "var(--color-texto-muted)", cursor: "pointer", fontSize: "0.85rem", padding: 0 };
const submitBtn = (loading: boolean): React.CSSProperties => ({ padding: "0.75rem", borderRadius: "8px", background: loading ? "var(--color-verde-oscuro)" : "var(--color-verde-medio)", color: "white", border: "none", fontWeight: 500, fontSize: "0.9rem", cursor: loading ? "not-allowed" : "pointer", marginTop: "0.5rem" });
