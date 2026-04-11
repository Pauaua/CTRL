"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Topbar({ title }: { title?: string }) {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <header style={{
      height: "56px",
      background: "var(--color-surface)",
      borderBottom: "1px solid var(--color-borde)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 1.5rem",
      flexShrink: 0,
    }}>
      {/* Título de sección */}
      {title && (
        <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--color-texto-secundario)", letterSpacing: "0.02em" }}>
          {title}
        </span>
      )}

      {/* Acciones derecha */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginLeft: "auto" }}>
        <ThemeToggle />

        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            {/* Avatar */}
            <div style={{ width: "30px", height: "30px", borderRadius: "50%", overflow: "hidden", background: "var(--color-verde-oscuro)", flexShrink: 0 }}>
              {user.fotoPerfil ? (
                <Image src={user.fotoPerfil} alt="foto" width={30} height={30} style={{ objectFit: "cover" }} />
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", color: "var(--color-verde-brillante)", fontWeight: 600 }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Nombre + rol */}
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--color-texto)" }}>
                {user.name}
              </div>
              <div style={{ fontSize: "0.68rem", color: "var(--color-texto-muted)", fontWeight: 300, letterSpacing: "0.06em" }}>
                {user.role}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
