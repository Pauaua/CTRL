import Link from "next/link";

export default function Hero() {
  return (
    <section style={{
      minHeight: "calc(100vh - 60px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      padding: "4rem 2rem",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Fondo decorativo */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(44, 112, 53, 0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ position: "relative", maxWidth: "700px" }}>
        {/* Etiqueta */}
        <span style={{
          display: "inline-block",
          padding: "0.3rem 0.9rem",
          borderRadius: "20px",
          border: "1px solid var(--color-borde-claro)",
          fontSize: "0.75rem",
          fontWeight: 500,
          color: "var(--color-verde-sage)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginBottom: "1.75rem",
        }}>
          Sistema de Gestión de Forestación Nativa
        </span>

        {/* Título */}
        <h1 style={{
          fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
          fontWeight: 600,
          lineHeight: 1.15,
          color: "var(--color-texto)",
          marginBottom: "1.25rem",
          letterSpacing: "-0.01em",
        }}>
          Formando comunidad se{" "}
          <span style={{ color: "var(--color-verde-brillante)" }}>
            reverdece el territorio
          </span>
        </h1>

        {/* Subtítulo */}
        <p style={{
          fontSize: "1.1rem",
          color: "var(--color-texto-secundario)",
          lineHeight: 1.7,
          maxWidth: "540px",
          margin: "0 auto 2.5rem",
          fontWeight: 300,
        }}>
          Plataforma integral para la gestión de proyectos de forestación nativa.
          Coordina equipos, asigna tareas y haz seguimiento del avance en tiempo real.
        </p>

        {/* CTAs */}
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/registro" style={{
            padding: "0.75rem 1.75rem",
            borderRadius: "8px",
            background: "var(--color-verde-medio)",
            color: "white",
            textDecoration: "none",
            fontWeight: 500,
            fontSize: "0.95rem",
            boxShadow: "var(--shadow-green)",
            transition: "background 0.2s, transform 0.15s",
          }}>
            Comenzar ahora
          </Link>
          <Link href="/login" style={{
            padding: "0.75rem 1.75rem",
            borderRadius: "8px",
            border: "1px solid var(--color-borde-claro)",
            color: "var(--color-texto-secundario)",
            textDecoration: "none",
            fontWeight: 400,
            fontSize: "0.95rem",
            transition: "border-color 0.2s, color 0.2s",
          }}>
            Iniciar sesión
          </Link>
        </div>
      </div>

      {/* Features cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "1.25rem",
        maxWidth: "900px",
        width: "100%",
        marginTop: "5rem",
        position: "relative",
      }}>
        {features.map((f) => (
          <div key={f.title} style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-borde)",
            borderRadius: "10px",
            padding: "1.5rem",
            textAlign: "left",
          }}>
            <div style={{ fontSize: "1.4rem", marginBottom: "0.75rem" }}>{f.icon}</div>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.4rem" }}>
              {f.title}
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--color-texto-muted)", lineHeight: 1.6, fontWeight: 300 }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

const features = [
  {
    icon: "🌱",
    title: "Gestión de proyectos",
    desc: "Crea y monitorea proyectos de forestación con fechas, ubicación y estado de avance.",
  },
  {
    icon: "👥",
    title: "Equipos y cargos",
    desc: "Asigna roles específicos por proyecto y gestiona a cada miembro del equipo.",
  },
  {
    icon: "✓",
    title: "Tareas y responsables",
    desc: "Define tareas, asígnalas a múltiples personas y controla prioridades y plazos.",
  },
];
