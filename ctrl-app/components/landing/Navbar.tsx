import Link from "next/link";

export default function Navbar() {
  return (
    <header style={{
      position: "sticky",
      top: 0,
      zIndex: 50,
      background: "rgba(11, 15, 11, 0.92)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid var(--color-borde)",
    }}>
      <nav style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "0 2rem",
        height: "60px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.4rem", fontWeight: 600, color: "var(--color-verde-brillante)", letterSpacing: "0.08em" }}>
            CTRL
          </span>
          <span style={{ fontSize: "0.75rem", color: "var(--color-texto-muted)", fontWeight: 300, letterSpacing: "0.1em" }}>
            Forestación
          </span>
        </div>

        {/* Acciones */}
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Link href="/login" style={{
            padding: "0.45rem 1.1rem",
            borderRadius: "6px",
            border: "1px solid var(--color-borde-claro)",
            color: "var(--color-texto-secundario)",
            textDecoration: "none",
            fontSize: "0.875rem",
            fontWeight: 400,
            transition: "border-color 0.2s, color 0.2s",
          }}>
            Iniciar sesión
          </Link>
          <Link href="/registro" style={{
            padding: "0.45rem 1.1rem",
            borderRadius: "6px",
            background: "var(--color-verde-medio)",
            color: "white",
            textDecoration: "none",
            fontSize: "0.875rem",
            fontWeight: 500,
            transition: "background 0.2s",
          }}>
            Registrarse
          </Link>
        </div>
      </nav>
    </header>
  );
}
