"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { logout } from "@/actions/auth.actions";

const navItems = [
  { href: "/dashboard", label: "Dashboard",    icon: "⬛" },
  { href: "/proyectos", label: "Proyectos",    icon: "🌲" },
  { href: "/tareas",    label: "Tareas",       icon: "✓"  },
  { href: "/cargos",    label: "Cargos",       icon: "◈"  },
];

const adminItems = [
  { href: "/usuarios",     label: "Usuarios",     icon: "◉" },
  { href: "/asignaciones", label: "Asignaciones", icon: "⇄" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <aside style={{
      width: "220px",
      minHeight: "100vh",
      background: "linear-gradient(180deg, var(--color-sidebar-top) 0%, var(--color-sidebar-mid) 50%, var(--color-sidebar-bot) 100%)",
      borderRight: "1px solid var(--color-borde)",
      display: "flex",
      flexDirection: "column",
      padding: "1.5rem 0",
      flexShrink: 0,
    }}>

      {/* Logo */}
      <div style={{ padding: "0 1.25rem 1.5rem", borderBottom: "1px solid var(--color-borde)" }}>
        <span style={{ fontSize: "1.6rem", fontWeight: 600, color: "var(--color-verde-brillante)", letterSpacing: "0.08em" }}>
          CTRL
        </span>
        <span style={{ display: "block", fontSize: "0.7rem", color: "var(--color-texto-muted)", fontWeight: 300, letterSpacing: "0.12em", textTransform: "uppercase", marginTop: "0.15rem" }}>
          Forestación
        </span>
      </div>

      {/* Nav principal */}
      <nav style={{ flex: 1, padding: "1rem 0" }}>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {navItems.map((item) => (
            <li key={item.href}><NavItem {...item} pathname={pathname} /></li>
          ))}
        </ul>

        {isAdmin && (
          <>
            <div style={{ padding: "0.75rem 1.25rem 0.25rem", fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-texto-muted)" }}>
              Admin
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {adminItems.map((item) => (
                <li key={item.href}><NavItem {...item} pathname={pathname} /></li>
              ))}
            </ul>
          </>
        )}
      </nav>

      {/* Perfil + Salir */}
      <div style={{ padding: "1rem 1.25rem", borderTop: "1px solid var(--color-borde)", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <NavItem href="/perfil" label="Mi Perfil" icon="○" pathname={pathname} />
        <form action={logout}>
          <button type="submit" style={{ width: "100%", background: "none", border: "1px solid var(--color-borde-claro)", borderRadius: "6px", padding: "0.5rem 0.75rem", color: "var(--color-texto-secundario)", fontSize: "0.85rem", cursor: "pointer", textAlign: "left", transition: "background 0.15s" }}>
            ← Salir
          </button>
        </form>
      </div>
    </aside>
  );
}

function NavItem({ href, label, icon, pathname }: { href: string; label: string; icon: string; pathname: string }) {
  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  return (
    <Link href={href} style={{
      display: "flex",
      alignItems: "center",
      gap: "0.6rem",
      padding: "0.55rem 1.25rem",
      fontSize: "0.875rem",
      fontWeight: active ? 500 : 300,
      color: active ? "var(--color-verde-brillante)" : "var(--color-texto-secundario)",
      background: active ? "var(--color-surface-hover)" : "transparent",
      borderLeft: active ? "2px solid var(--color-verde-brillante)" : "2px solid transparent",
      textDecoration: "none",
      transition: "all 0.15s",
    }}>
      <span style={{ fontSize: "0.9rem", opacity: 0.8 }}>{icon}</span>
      {label}
    </Link>
  );
}
