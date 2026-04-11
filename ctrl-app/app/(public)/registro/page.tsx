"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registro } from "@/actions/auth.actions";

export default function RegistroPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  function validatePasswords(form: HTMLFormElement) {
    const pass = (form.elements.namedItem("password") as HTMLInputElement).value;
    const confirm = (form.elements.namedItem("confirmar") as HTMLInputElement).value;
    if (pass && confirm && pass !== confirm) {
      setPassError("Las contraseñas no coinciden");
      return false;
    }
    setPassError(null);
    return true;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validatePasswords(e.currentTarget)) return;

    setError(null);
    setLoading(true);

    const result = await registro(new FormData(e.currentTarget));
    setLoading(false);

    if (result?.error) {
      setError(result.error);
    } else {
      router.push("/login?registered=1");
    }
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
        maxWidth: "480px",
        background: "var(--color-surface)",
        border: "1px solid var(--color-borde)",
        borderRadius: "12px",
        padding: "2.5rem",
        boxShadow: "var(--shadow-lg)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          <span style={{ fontSize: "1.8rem", fontWeight: 600, color: "var(--color-verde-brillante)", letterSpacing: "0.08em" }}>
            CTRL
          </span>
          <p style={{ fontSize: "0.8rem", color: "var(--color-texto-muted)", fontWeight: 300, marginTop: "0.25rem" }}>
            Forestación Nativa
          </p>
        </div>

        <h1 style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "1.75rem", textAlign: "center" }}>
          Crear cuenta
        </h1>

        {error && (
          <div style={alertStyle("error")}>{error}</div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Fila nombre + apellido */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <Field name="nombre" label="Nombre" placeholder="Ana" required minLength={2} />
            <Field name="apellido" label="Apellido" placeholder="García" required minLength={2} />
          </div>

          <Field name="username" label="Username" placeholder="ana.garcia" required minLength={3}
            pattern="[a-zA-Z0-9._-]+" title="Solo letras, números, puntos, guiones" />

          <Field name="email" label="Correo electrónico" type="email" placeholder="ana@email.com" required />

          <Field name="telefono" label="Teléfono (opcional)" type="tel" placeholder="+56 9 0000 0000" />

          {/* Fila contraseñas */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <Field name="password" label="Contraseña" type="password" placeholder="••••••" required minLength={6} />
            <div>
              <label style={labelStyle}>Confirmar</label>
              <input
                name="confirmar"
                type="password"
                placeholder="••••••"
                required
                minLength={6}
                autoComplete="new-password"
                style={{ ...inputStyle, borderColor: passError ? "var(--color-rojo)" : undefined }}
              />
              {passError && <span style={{ fontSize: "0.75rem", color: "var(--color-rojo)" }}>{passError}</span>}
            </div>
          </div>

          {/* Foto de perfil */}
          <div>
            <label style={labelStyle}>Foto de perfil (opcional, máx. 5 MB)</label>
            <input
              name="foto"
              type="file"
              accept="image/*"
              style={{ ...inputStyle, padding: "0.5rem 0.9rem", cursor: "pointer" }}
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
              boxShadow: "var(--shadow-green)",
            }}
          >
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--color-texto-muted)", fontWeight: 300 }}>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" style={{ color: "var(--color-verde-sage)", textDecoration: "none", fontWeight: 400 }}>
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ name, label, placeholder, type = "text", required = false, minLength, pattern, title }: {
  name: string; label: string; placeholder?: string; type?: string;
  required?: boolean; minLength?: number; pattern?: string; title?: string;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        pattern={pattern}
        title={title}
        autoComplete={type === "password" ? "new-password" : undefined}
        style={inputStyle}
      />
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
  fontSize: "0.875rem",
  outline: "none",
};

function alertStyle(type: "error"): React.CSSProperties {
  return {
    padding: "0.75rem 1rem",
    borderRadius: "6px",
    marginBottom: "1rem",
    fontSize: "0.85rem",
    background: "rgba(192,57,43,0.12)",
    border: "1px solid var(--color-rojo)",
    color: "var(--color-rojo)",
  };
}
