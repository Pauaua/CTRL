"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { crearTarea, editarTarea } from "@/actions/tarea.actions";

type Proyecto = { id: number; nombre: string };
type Cargo = { id: number; nombre: string; proyectoId: number };

interface Props {
  proyectos: Proyecto[];
  cargos: Cargo[];
  defaults?: {
    id: number; nombre: string; descripcion: string | null;
    actividadesARealizar: string | null; estado: string; prioridad: string;
    fechaLimite: Date | null; proyectoId: number; cargoId: number | null;
  };
}

export default function TareaForm({ proyectos, cargos, defaults }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [proyectoSel, setProyectoSel] = useState<number | null>(defaults?.proyectoId ?? null);
  const isEdit = !!defaults;

  const cargosFiltrados = proyectoSel
    ? cargos.filter((c) => c.proyectoId === proyectoSel)
    : [];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = isEdit ? await editarTarea(defaults!.id, fd) : await crearTarea(fd);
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
          {isEdit ? "Editar tarea" : "Nueva tarea"}
        </h1>
      </div>

      {error && <div style={errorBox}>{error}</div>}

      <form onSubmit={handleSubmit} style={formStyle}>
        <Field name="nombre" label="Nombre de la tarea" required defaultValue={defaults?.nombre} />
        <Field name="descripcion" label="Descripción" textarea defaultValue={defaults?.descripcion ?? ""} />
        <Field name="actividadesARealizar" label="Actividades a realizar" textarea defaultValue={defaults?.actividadesARealizar ?? ""} />

        <div>
          <label style={labelStyle}>Proyecto <span style={{ color: "var(--color-rojo)" }}>*</span></label>
          <select
            name="proyectoId"
            required
            defaultValue={defaults?.proyectoId ?? ""}
            onChange={(e) => setProyectoSel(Number(e.target.value) || null)}
            style={inputStyle}
          >
            <option value="">— Selecciona un proyecto —</option>
            {proyectos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Cargo responsable (opcional)</label>
          <select name="cargoId" defaultValue={defaults?.cargoId ?? ""} style={inputStyle}
            disabled={cargosFiltrados.length === 0}>
            <option value="">— Sin cargo asignado —</option>
            {cargosFiltrados.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
          {proyectoSel && cargosFiltrados.length === 0 && (
            <p style={{ fontSize: "0.75rem", color: "var(--color-texto-muted)", marginTop: "0.25rem" }}>
              Este proyecto no tiene cargos definidos aún.
            </p>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
          <div>
            <label style={labelStyle}>Estado</label>
            <select name="estado" defaultValue={defaults?.estado ?? "PENDIENTE"} style={inputStyle}>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PROGRESO">En progreso</option>
              <option value="COMPLETADA">Completada</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Prioridad</label>
            <select name="prioridad" defaultValue={defaults?.prioridad ?? "MEDIA"} style={inputStyle}>
              <option value="BAJA">Baja</option>
              <option value="MEDIA">Media</option>
              <option value="ALTA">Alta</option>
            </select>
          </div>
          <Field name="fechaLimite" label="Fecha límite" type="date"
            defaultValue={toDateInput(defaults?.fechaLimite ?? null)} />
        </div>

        <button type="submit" disabled={loading} style={submitBtn(loading)}>
          {loading ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear tarea"}
        </button>
      </form>
    </div>
  );
}

function Field({ name, label, required, defaultValue, type = "text", textarea }: {
  name: string; label: string; required?: boolean; defaultValue?: string; type?: string; textarea?: boolean;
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
