import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default async function UsuarioDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const usuario = await prisma.usuario.findUnique({
    where: { id: parseInt(id) },
    include: {
      membresias: {
        include: {
          proyecto: { select: { id: true, nombre: true, estado: true } },
          cargo:    { select: { nombre: true } },
        },
      },
    },
  });

  if (!usuario) notFound();

  return (
    <div style={{ maxWidth: "640px" }}>
      <Link href="/usuarios" style={{ fontSize: "0.8rem", color: "var(--color-texto-muted)", textDecoration: "none" }}>← Usuarios</Link>

      {/* Header perfil */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", margin: "1.5rem 0 2rem" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "50%", overflow: "hidden", background: "var(--color-verde-oscuro)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--color-borde-claro)" }}>
          {usuario.fotoPerfil
            ? <Image src={usuario.fotoPerfil} alt="foto" width={64} height={64} style={{ objectFit: "cover" }} />
            : <span style={{ fontSize: "1.4rem", color: "var(--color-verde-brillante)", fontWeight: 600 }}>{usuario.nombre.charAt(0)}</span>
          }
        </div>
        <div>
          <h1 style={{ fontSize: "1.3rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.25rem" }}>
            {usuario.nombre} {usuario.apellido}
          </h1>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.15rem 0.55rem", borderRadius: "20px",
              color: usuario.rol === "ADMIN" ? "var(--color-azul)" : "var(--color-verde-sage)",
              background: usuario.rol === "ADMIN" ? "rgba(41,128,185,0.12)" : "rgba(122,171,128,0.1)" }}>
              {usuario.rol}
            </span>
            <span style={{ fontSize: "0.72rem", padding: "0.15rem 0.55rem", borderRadius: "20px",
              color: usuario.estado === "ACTIVO" ? "var(--color-verde-brillante)" : "var(--color-texto-muted)",
              background: usuario.estado === "ACTIVO" ? "rgba(106,190,112,0.1)" : "rgba(122,158,126,0.08)" }}>
              {usuario.estado}
            </span>
          </div>
        </div>
        <Link href={`/usuarios/${usuario.id}/editar`} style={{ marginLeft: "auto", padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(41,128,185,0.15)", border: "1px solid rgba(41,128,185,0.3)", color: "#5dade2", textDecoration: "none", fontSize: "0.8rem" }}>
          Editar
        </Link>
      </div>

      {/* Datos */}
      <Section title="Información">
        <InfoRow label="Username"  value={`@${usuario.username}`} />
        <InfoRow label="Email"     value={usuario.email} />
        {usuario.telefono && <InfoRow label="Teléfono" value={usuario.telefono} />}
        <InfoRow label="Miembro desde" value={new Date(usuario.fechaCreacion).toLocaleDateString("es-CL")} />
      </Section>

      {/* Proyectos */}
      <Section title={`Proyectos (${usuario.membresias.length})`}>
        {usuario.membresias.length === 0 ? (
          <p style={{ color: "var(--color-texto-muted)", fontSize: "0.82rem", fontWeight: 300 }}>Sin proyectos asignados.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {usuario.membresias.map((m) => (
              <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.65rem 1rem", background: "var(--color-surface-raised)", borderRadius: "6px" }}>
                <Link href={`/proyectos/${m.proyecto.id}`} style={{ fontSize: "0.875rem", color: "var(--color-verde-sage)", textDecoration: "none", fontWeight: 500 }}>
                  {m.proyecto.nombre}
                </Link>
                {m.cargo && (
                  <span style={{ fontSize: "0.72rem", color: "var(--color-texto-muted)", background: "rgba(122,171,128,0.1)", padding: "0.15rem 0.55rem", borderRadius: "4px" }}>
                    {m.cargo.nombre}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1.25rem", marginBottom: "1.25rem" }}>
      <h2 style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-texto-muted)", marginBottom: "0.9rem" }}>{title}</h2>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.5rem" }}>
      <span style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300, minWidth: "110px", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: "0.82rem", color: "var(--color-texto)" }}>{value}</span>
    </div>
  );
}
