"use client";

import { useState } from "react";

export default function ContactoForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");

    const fd = new FormData(e.currentTarget);
    const body = {
      nombre: fd.get("nombre"),
      social: fd.get("social"),
      email: fd.get("email"),
      mensaje: fd.get("mensaje"),
    };

    const res = await fetch("/api/contacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setStatus(res.ok ? "ok" : "error");
    if (res.ok) (e.target as HTMLFormElement).reset();
  }

  return (
    <section style={{ padding: "5rem 2rem", borderTop: "1px solid var(--color-borde)" }}>
      <div style={{ maxWidth: "540px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.5rem", textAlign: "center" }}>
          Contacto
        </h2>
        <p style={{ color: "var(--color-texto-muted)", fontSize: "0.875rem", textAlign: "center", marginBottom: "2rem", fontWeight: 300 }}>
          ¿Dudas o quieres sumarte a la red? Escríbenos.
        </p>

        {status === "ok" && (
          <div style={{ background: "var(--color-verde-oscuro)", border: "1px solid var(--color-verde-medio)", borderRadius: "8px", padding: "0.9rem 1.25rem", marginBottom: "1.5rem", color: "var(--color-verde-brillante)", fontSize: "0.875rem" }}>
            Mensaje enviado correctamente. Te responderemos pronto.
          </div>
        )}
        {status === "error" && (
          <div style={{ background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", borderRadius: "8px", padding: "0.9rem 1.25rem", marginBottom: "1.5rem", color: "var(--color-rojo)", fontSize: "0.875rem" }}>
            Error al enviar. Intenta de nuevo.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Field name="nombre" label="Nombre" placeholder="Tu nombre" required />
          <Field name="social" label="Red social (opcional)" placeholder="@usuario o URL" />
          <Field name="email" label="Correo electrónico" type="email" placeholder="tu@email.com" required />
          <div>
            <label style={labelStyle}>Mensaje</label>
            <textarea
              name="mensaje"
              placeholder="¿En qué podemos ayudarte?"
              required
              rows={4}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            style={{
              padding: "0.75rem",
              borderRadius: "8px",
              background: status === "loading" ? "var(--color-verde-oscuro)" : "var(--color-verde-medio)",
              color: "white",
              border: "none",
              fontWeight: 500,
              fontSize: "0.9rem",
              cursor: status === "loading" ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
          >
            {status === "loading" ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>
      </div>
    </section>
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
