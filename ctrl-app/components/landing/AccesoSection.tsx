import Link from "next/link";

export default function AccesoSection() {
  return (
    <section style={{
      padding: "5rem 2rem",
      borderTop: "1px solid var(--color-borde)",
    }}>
      <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
        <h2 style={{
          fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
          fontWeight: 600,
          color: "var(--color-texto)",
          marginBottom: "0.75rem",
        }}>
          ¿Ya tienes una cuenta?
        </h2>
        <p style={{
          color: "var(--color-texto-secundario)",
          fontSize: "1rem",
          fontWeight: 300,
          marginBottom: "2.5rem",
        }}>
          Accede al panel de gestión o solicita unirte a un proyecto existente.
        </p>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/login" style={{
            padding: "0.75rem 2rem",
            borderRadius: "8px",
            background: "var(--color-verde-oscuro)",
            border: "1px solid var(--color-verde-medio)",
            color: "var(--color-verde-brillante)",
            textDecoration: "none",
            fontWeight: 500,
            fontSize: "0.95rem",
            transition: "background 0.2s",
          }}>
            Ir al panel
          </Link>
          <Link href="/registro" style={{
            padding: "0.75rem 2rem",
            borderRadius: "8px",
            border: "1px solid var(--color-borde-claro)",
            color: "var(--color-texto-secundario)",
            textDecoration: "none",
            fontWeight: 400,
            fontSize: "0.95rem",
            transition: "border-color 0.2s",
          }}>
            Crear cuenta
          </Link>
        </div>
      </div>
    </section>
  );
}
