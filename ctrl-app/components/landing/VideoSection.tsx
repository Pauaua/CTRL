export default function VideoSection() {
  // Sección reservada para video institucional o galería de imágenes del proyecto
  return (
    <section style={{
      padding: "5rem 2rem",
      borderTop: "1px solid var(--color-borde)",
    }}>
      <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
        <h2 style={{
          fontSize: "clamp(1.4rem, 3vw, 2rem)",
          fontWeight: 600,
          color: "var(--color-texto)",
          marginBottom: "0.75rem",
        }}>
          El territorio en acción
        </h2>
        <p style={{
          color: "var(--color-texto-secundario)",
          fontSize: "0.9rem",
          fontWeight: 300,
          marginBottom: "2.5rem",
        }}>
          Cada planta es un paso hacia la restauración del bosque nativo.
        </p>

        {/* Placeholder — reemplazar con <video> o <iframe> real */}
        <div style={{
          width: "100%",
          aspectRatio: "16/9",
          background: "var(--color-surface)",
          border: "1px solid var(--color-borde)",
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--color-texto-muted)",
          fontSize: "0.875rem",
          fontWeight: 300,
        }}>
          Video del proyecto — próximamente
        </div>
      </div>
    </section>
  );
}
