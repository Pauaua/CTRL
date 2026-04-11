"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { crearUsuario, editarUsuario } from "@/actions/usuario.actions";

interface Props {
  defaults?: {
    id: number; username: string; nombre: string; apellido: string;
    email: string; telefono: string | null; rol: string; estado: string;
    fotoPerfil: string | null;
  };
}

export default function UsuarioForm({ defaults }: Props) {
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
      ? await editarUsuario(defaults!.id, fd)
      : await crearUsuario(fd);
    setLoading(false);
    if (result?.error) setError(result.error);
  }

  return (
    <div style={{ maxWidth: "560px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <button onClick={() => router.back()} style={backBtn}>← Volver</button>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>
          {isEdit ? "Editar usuario" : "Nuevo usuario"}
        </h1>
      </div>

      {error && <div style={errorBox}>{error}</div>}

      <form onSubmit={handleSubmit} style={formStyle} encType="multipart/form-data">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <Field name="nombre" label="Nombre" required defaultValue={defaults?.nombre} />
          <Field name="apellido" label="Apellido" required defaultValue={defaults?.apellido} />
        </div>

        <Field name="username" label="Username" required defaultValue={defaults?.username}
          pattern="[a-zA-Z0-9._-]+" title="Solo letras, números, puntos, guiones"
          note={isEdit ? "No se puede cambiar el username" : undefined}
          disabled={isEdit} />

        <Field name="email" label="Correo electrónico" type="email" required defaultValue={defaults?.email}
          note={isEdit ? "No se puede cambiar el email" : undefined}
          disabled={isEdit} />

        <Field name="telefono" label="Teléfono (opcional)" type="tel" defaultValue={defaults?.telefono ?? ""} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div>
            <label style={labelStyle}>Contraseña {isEdit && <span style={{ color: "var(--color-texto-muted)", fontWeight: 300 }}>(dejar vacío para no cambiar)</span>}</label>
            <input name="password" type="password" minLength={6} placeholder="••••••"
              required={!isEdit} autoComplete="new-password" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Rol</label>
            <select name="rol" defaultValue={defaults?.rol ?? "MEMBER"} style={inputStyle}>
              <option value="MEMBER">Miembro</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Estado</label>
          <select name="estado" defaultValue={defaults?.estado ?? "ACTIVO"} style={inputStyle}>
            <option value="ACTIVO">Activo</option>
            <option value="INACTIVO">Inactivo</option>
          </select>
        </div>

        {/* Foto de perfil */}
        <div>
          <label style={labelStyle}>Foto de perfil (opcional, máx. 5 MB)</label>
          {defaults?.fotoPerfil && (
            <div style={{ marginBottom: "0.5rem" }}>
              <Image src={defaults.fotoPerfil} alt="foto actual" width={48} height={48}
                style={{ borderRadius: "50%", objectFit: "cover", border: "2px solid var(--color-borde)" }} />
              <span style={{ fontSize: "0.75rem", color: "var(--color-texto-muted)", marginLeft: "0.5rem" }}>Foto actual</span>
            </div>
          )}
          <input name="foto" type="file" accept="image/*"
            style={{ ...inputStyle, padding: "0.5rem 0.9rem", cursor: "pointer" }} />
        </div>

        <button type="submit" disabled={loading} style={submitBtn(loading)}>
          {loading ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear usuario"}
        </button>
      </form>
    </div>
  );
}

function Field({ name, label, required, defaultValue, type = "text", pattern, title, note, disabled }: {
  name: string; label: string; required?: boolean; defaultValue?: string;
  type?: string; pattern?: string; title?: string; note?: string; disabled?: boolean;
}) {
  return (
    <div>
      <label style={labelStyle}>
        {label}
        {note && <span style={{ color: "var(--color-texto-muted)", fontWeight: 300, fontSize: "0.72rem", marginLeft: "0.4rem" }}>{note}</span>}
      </label>
      <input name={name} type={type} required={required} defaultValue={defaultValue}
        pattern={pattern} title={title} disabled={disabled}
        style={{ ...inputStyle, opacity: disabled ? 0.5 : 1 }} />
    </div>
  );
}

const formStyle: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "1.1rem" };
const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.8rem", fontWeight: 500, color: "var(--color-texto-secundario)", marginBottom: "0.35rem" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "0.65rem 0.9rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "6px", color: "var(--color-texto)", fontSize: "0.875rem", outline: "none" };
const errorBox: React.CSSProperties = { padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", color: "var(--color-rojo)", fontSize: "0.85rem" };
const backBtn: React.CSSProperties = { background: "none", border: "none", color: "var(--color-texto-muted)", cursor: "pointer", fontSize: "0.85rem", padding: 0 };
const submitBtn = (loading: boolean): React.CSSProperties => ({ padding: "0.75rem", borderRadius: "8px", background: loading ? "var(--color-verde-oscuro)" : "var(--color-verde-medio)", color: "white", border: "none", fontWeight: 500, fontSize: "0.9rem", cursor: loading ? "not-allowed" : "pointer", marginTop: "0.5rem" });
