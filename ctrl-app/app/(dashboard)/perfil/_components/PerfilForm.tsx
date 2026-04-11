"use client";

import { useState } from "react";
import Image from "next/image";
import { actualizarPerfil } from "@/actions/perfil.actions";

type Usuario = {
  id: number;
  username: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: string;
  fotoPerfil: string | null;
};

export default function PerfilForm({ usuario }: { usuario: Usuario }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    const fd = new FormData(e.currentTarget);
    const res = await actualizarPerfil(fd);
    setLoading(false);
    if (res?.error) setError(res.error);
    else setSuccess(true);
  }

  return (
    <div style={{ maxWidth: "560px" }}>
      <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.3rem" }}>Mi perfil</h1>
      <p style={{ fontSize: "0.82rem", color: "var(--color-texto-muted)", fontWeight: 300, marginBottom: "2rem" }}>
        Actualiza tus datos personales.
      </p>

      {error && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", color: "var(--color-rojo)", fontSize: "0.85rem" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", background: "rgba(106,190,112,0.1)", border: "1px solid var(--color-verde-brillante)", color: "var(--color-verde-brillante)", fontSize: "0.85rem" }}>
          Perfil actualizado correctamente.
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        {/* Foto */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <div style={{ width: "72px", height: "72px", borderRadius: "50%", overflow: "hidden", background: "var(--color-verde-oscuro)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {preview
              ? <img src={preview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : usuario.fotoPerfil
                ? <Image src={usuario.fotoPerfil} alt="foto" width={72} height={72} style={{ objectFit: "cover" }} />
                : <span style={{ fontSize: "1.5rem", color: "var(--color-verde-brillante)", fontWeight: 600 }}>{usuario.nombre.charAt(0).toUpperCase()}</span>
            }
          </div>
          <div>
            <label style={labelStyle}>Foto de perfil</label>
            <input
              type="file"
              name="foto"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPreview(URL.createObjectURL(f));
              }}
              style={{ fontSize: "0.82rem", color: "var(--color-texto-muted)" }}
            />
            <p style={{ fontSize: "0.72rem", color: "var(--color-texto-muted)", marginTop: "0.25rem" }}>Máx. 5MB</p>
          </div>
        </div>

        {/* Datos no editables */}
        <div style={{ padding: "0.75rem 1rem", background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "8px", fontSize: "0.82rem", color: "var(--color-texto-muted)", display: "flex", gap: "2rem" }}>
          <span>@{usuario.username}</span>
          <span>{usuario.email}</span>
          <span style={{ textTransform: "capitalize" }}>{usuario.rol}</span>
        </div>

        {/* Nombre */}
        <div style={{ display: "flex", gap: "1rem" }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Nombre</label>
            <input name="nombre" defaultValue={usuario.nombre} required style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Apellido</label>
            <input name="apellido" defaultValue={usuario.apellido} required style={inputStyle} />
          </div>
        </div>

        {/* Teléfono */}
        <div>
          <label style={labelStyle}>Teléfono</label>
          <input name="telefono" defaultValue={usuario.telefono ?? ""} style={inputStyle} placeholder="Opcional" />
        </div>

        {/* Contraseña */}
        <div>
          <label style={labelStyle}>Nueva contraseña <span style={{ fontWeight: 300, color: "var(--color-texto-muted)" }}>(dejar vacío para no cambiar)</span></label>
          <input name="password" type="password" style={inputStyle} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
        </div>

        <button type="submit" disabled={loading} style={btnPrimary}>
          {loading ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.78rem", fontWeight: 500, color: "var(--color-texto-secundario)", marginBottom: "0.3rem" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "0.6rem 0.8rem", background: "var(--color-bg)", border: "1px solid var(--color-borde)", borderRadius: "6px", color: "var(--color-texto)", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" };
const btnPrimary: React.CSSProperties = { padding: "0.65rem 1.25rem", borderRadius: "6px", background: "var(--color-verde-medio)", color: "white", border: "none", fontWeight: 500, fontSize: "0.9rem", cursor: "pointer", alignSelf: "flex-start" };
