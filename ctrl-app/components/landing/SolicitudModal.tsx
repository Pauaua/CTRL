"use client";

import { useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SolicitudModal({ open, onClose }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");

    const fd = new FormData(e.currentTarget);
    const body = {
      nombre: fd.get("nombre"),
      social: fd.get("social"),
      email: fd.get("email"),
      mensaje: `SOLICITUD DE ACCESO: ${fd.get("mensaje")}`,
    };

    const res = await fetch("/api/contacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setStatus(res.ok ? "ok" : "error");
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: 100,
          backdropFilter: "blur(4px)",
        }}
      />

      {/* Modal */}
      <div style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 101,
        width: "min(480px, 90vw)",
        background: "var(--color-surface-raised)",
        border: "1px solid var(--color-borde-claro)",
        borderRadius: "12px",
        padding: "2rem",
        boxShadow: "var(--shadow-lg)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--color-texto)" }}>
            Solicitar acceso
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--color-texto-muted)", cursor: "pointer", fontSize: "1.2rem", lineHeight: 1 }}>
            ×
          </button>
        </div>

        {status === "ok" ? (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>✓</div>
            <p style={{ color: "var(--color-verde-brillante)", fontWeight: 500 }}>Solicitud enviada</p>
            <p style={{ color: "var(--color-texto-muted)", fontSize: "0.875rem", marginTop: "0.5rem", fontWeight: 300 }}>
              Un administrador revisará tu solicitud y te contactará.
            </p>
            <button onClick={onClose} style={{ marginTop: "1.5rem", padding: "0.6rem 1.5rem", borderRadius: "6px", background: "var(--color-verde-oscuro)", border: "1px solid var(--color-verde-medio)", color: "var(--color-verde-brillante)", cursor: "pointer", fontSize: "0.875rem" }}>
              Cerrar
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <Field name="nombre" label="Nombre" placeholder="Tu nombre completo" required />
            <Field name="social" label="Red social (opcional)" placeholder="@usuario o URL" />
            <Field name="email" label="Correo electrónico" type="email" placeholder="tu@email.com" required />
            <div>
              <label style={labelStyle}>¿Por qué quieres unirte?</label>
              <textarea
                name="mensaje"
                placeholder="Cuéntanos brevemente..."
                required
                rows={3}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>
            {status === "error" && (
              <p style={{ color: "var(--color-rojo)", fontSize: "0.8rem" }}>Error al enviar. Intenta de nuevo.</p>
            )}
            <button
              type="submit"
              disabled={status === "loading"}
              style={{ padding: "0.7rem", borderRadius: "8px", background: "var(--color-verde-medio)", color: "white", border: "none", fontWeight: 500, fontSize: "0.9rem", cursor: status === "loading" ? "not-allowed" : "pointer" }}
            >
              {status === "loading" ? "Enviando..." : "Enviar solicitud"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}

function Field({ name, label, placeholder, type = "text", required = false }: {
  name: string; label: string; placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input name={name} type={type} placeholder={placeholder} required={required} style={inputStyle} />
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.8rem",
  fontWeight: 500,
  color: "var(--color-texto-secundario)",
  marginBottom: "0.35rem",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.65rem 0.9rem",
  background: "var(--color-surface)",
  border: "1px solid var(--color-borde)",
  borderRadius: "6px",
  color: "var(--color-texto)",
  fontSize: "0.875rem",
  outline: "none",
};
