export default function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid var(--color-borde)",
      padding: "2rem",
      textAlign: "center",
    }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "center" }}>
        <span style={{ fontSize: "1rem", fontWeight: 600, color: "var(--color-verde-brillante)", letterSpacing: "0.08em" }}>
          CTRL
        </span>
        <p style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300 }}>
          Sistema de Gestión de Forestación Nativa · ALT Asamblea Las Torres · 2025
        </p>
      </div>
    </footer>
  );
}
