"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { login } from "@/actions/auth.actions";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const registered = searchParams.get("registered");
  const callbackError = searchParams.get("error");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await login(new FormData(e.currentTarget));
    setLoading(false);

    if (result?.error) setError(result.error);
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem",
      background: "var(--color-bg)",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "400px",
        background: "var(--color-surface)",
        border: "1px solid var(--color-borde)",
        borderRadius: "12px",
        padding: "2.5rem",
        boxShadow: "var(--shadow-lg)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <span style={{ fontSize: "1.8rem", fontWeight: 600, color: "var(--color-verde-brillante)", letterSpacing: "0.08em" }}>
            CTRL
          </span>
          <p style={{ fontSize: "0.8rem", color: "var(--color-texto-muted)", fontWeight: 300, marginTop: "0.25rem" }}>
            Forestación Nativa
          </p>
        </div>

        <h1 style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "1.75rem", textAlign: "center" }}>
          Iniciar sesión
        </h1>

        {/* Mensajes de estado */}
        {registered && (
          <div style={alertStyle("success")}>
            Cuenta creada exitosamente. Ya puedes ingresar.
          </div>
        )}
        {(error || callbackError) && (
          <div style={alertStyle("error")}>
            {error ?? "Credenciales incorrectas. Intenta de nuevo."}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          <div>
            <label style={labelStyle}>Email o username</label>
            <input
              name="identifier"
              type="text"
              placeholder="tu@email.com o @username"
              required
              autoComplete="username"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Contraseña</label>
            <input
              name="password"
              type="password"
              placeholder="••••••"
              required
              minLength={6}
              autoComplete="current-password"
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.5rem",
              padding: "0.75rem",
              borderRadius: "8px",
              background: loading ? "var(--color-verde-oscuro)" : "var(--color-verde-medio)",
              color: "white",
              border: "none",
              fontWeight: 500,
              fontSize: "0.95rem",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
              boxShadow: "var(--shadow-green)",
            }}
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--color-texto-muted)", fontWeight: 300 }}>
          ¿No tienes cuenta?{" "}
          <Link href="/registro" style={{ color: "var(--color-verde-sage)", textDecoration: "none", fontWeight: 400 }}>
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.8rem",
  fontWeight: 500,
  color: "var(--color-texto-secundario)",
  marginBottom: "0.4rem",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.7rem 0.9rem",
  background: "var(--color-bg)",
  border: "1px solid var(--color-borde)",
  borderRadius: "6px",
  color: "var(--color-texto)",
  fontSize: "0.9rem",
  outline: "none",
  transition: "border-color 0.2s",
};

function alertStyle(type: "success" | "error"): React.CSSProperties {
  return {
    padding: "0.75rem 1rem",
    borderRadius: "6px",
    marginBottom: "1rem",
    fontSize: "0.85rem",
    fontWeight: 400,
    ...(type === "success"
      ? { background: "rgba(28,74,32,0.4)", border: "1px solid var(--color-verde-medio)", color: "var(--color-verde-brillante)" }
      : { background: "rgba(192,57,43,0.12)", border: "1px solid var(--color-rojo)", color: "var(--color-rojo)" }),
  };
}
