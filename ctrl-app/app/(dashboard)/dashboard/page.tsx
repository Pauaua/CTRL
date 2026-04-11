import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const [totalUsuarios, usuariosActivos, totalProyectos, proyectosEnProgreso, totalTareas, totalCargos] =
    await Promise.all([
      prisma.usuario.count(),
      prisma.usuario.count({ where: { estado: "ACTIVO" } }),
      prisma.proyecto.count(),
      prisma.proyecto.count({ where: { estado: "EN_PROGRESO" } }),
      prisma.tarea.count(),
      prisma.cargo.count(),
    ]);

  const stats = [
    { label: "Miembros totales",  value: totalUsuarios,       sub: `${usuariosActivos} activos` },
    { label: "Proyectos",         value: totalProyectos,      sub: `${proyectosEnProgreso} en progreso` },
    { label: "Tareas",            value: totalTareas,         sub: "registradas" },
    { label: "Cargos definidos",  value: totalCargos,         sub: "en todos los proyectos" },
  ];

  const accesos = [
    { href: "/proyectos",    label: "Proyectos",    desc: "Gestiona y monitorea los proyectos de forestación", icon: "🌲" },
    { href: "/tareas",       label: "Tareas",       desc: "Asigna y controla el estado de las tareas",         icon: "✓" },
    { href: "/cargos",       label: "Cargos",       desc: "Define los roles de cada proyecto",                 icon: "◈" },
    { href: "/perfil",       label: "Mi perfil",    desc: "Actualiza tus datos personales y foto",             icon: "○" },
    ...(isAdmin ? [
      { href: "/usuarios",     label: "Usuarios",     desc: "Administra las cuentas del sistema",              icon: "◉" },
      { href: "/asignaciones", label: "Asignaciones", desc: "Gestiona los miembros de cada proyecto",          icon: "⇄" },
    ] : []),
  ];

  return (
    <div style={{ maxWidth: "960px" }}>
      <div style={{ marginBottom: "2.5rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.3rem" }}>
          Bienvenido, {session?.user?.name?.split(" ")[0]}
        </h1>
        <p style={{ color: "var(--color-texto-muted)", fontWeight: 300, fontSize: "0.9rem" }}>
          Formando comunidad se reverdece el territorio
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "3rem" }}>
        {stats.map((s) => (
          <div key={s.label} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1.25rem 1.5rem" }}>
            <div style={{ fontSize: "2rem", fontWeight: 600, color: "var(--color-verde-brillante)", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--color-texto)", marginTop: "0.4rem" }}>{s.label}</div>
            <div style={{ fontSize: "0.72rem", color: "var(--color-texto-muted)", fontWeight: 300, marginTop: "0.15rem" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Accesos rápidos */}
      <h2 style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-texto-muted)", marginBottom: "1rem" }}>
        Acceso rápido
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem" }}>
        {accesos.map((a) => (
          <Link key={a.href} href={a.href} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1.25rem", textDecoration: "none", display: "block", transition: "border-color 0.2s" }}>
            <div style={{ fontSize: "1.3rem", marginBottom: "0.6rem" }}>{a.icon}</div>
            <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-texto)", marginBottom: "0.3rem" }}>{a.label}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--color-texto-muted)", fontWeight: 300, lineHeight: 1.5 }}>{a.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
