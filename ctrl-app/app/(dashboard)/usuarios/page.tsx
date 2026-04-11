import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import Image from "next/image";
import { eliminarUsuario } from "@/actions/usuario.actions";
import BtnEliminar from "@/components/ui/BtnEliminar";

export default async function UsuariosPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  const usuarios = await prisma.usuario.findMany({
    include: { _count: { select: { membresias: true } } },
    orderBy: { nombre: "asc" },
  });

  return (
    <div style={{ maxWidth: "900px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--color-texto)" }}>Usuarios</h1>
        {isAdmin && <Link href="/usuarios/nuevo" style={btnPrimary}>+ Nuevo usuario</Link>}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {usuarios.map((u) => (
          <div key={u.id} style={{ background: "var(--color-surface)", border: "1px solid var(--color-borde)", borderRadius: "10px", padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            {/* Avatar */}
            <div style={{ width: "38px", height: "38px", borderRadius: "50%", overflow: "hidden", background: "var(--color-verde-oscuro)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {u.fotoPerfil
                ? <Image src={u.fotoPerfil} alt="foto" width={38} height={38} style={{ objectFit: "cover" }} />
                : <span style={{ fontSize: "0.85rem", color: "var(--color-verde-brillante)", fontWeight: 600 }}>{u.nombre.charAt(0).toUpperCase()}</span>
              }
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.2rem" }}>
                <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--color-texto)" }}>{u.nombre} {u.apellido}</span>
                <RolBadge rol={u.rol} />
                <EstadoBadge estado={u.estado} />
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-texto-muted)", fontWeight: 300, display: "flex", gap: "1rem" }}>
                <span>@{u.username}</span>
                <span>{u.email}</span>
                <span>{u._count.membresias} proyecto{u._count.membresias !== 1 ? "s" : ""}</span>
              </div>
            </div>

            {/* Acciones */}
            <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
              <Link href={`/usuarios/${u.id}`} style={btnOutline}>Ver</Link>
              {isAdmin && <Link href={`/usuarios/${u.id}/editar`} style={btnSecondary}>Editar</Link>}
              {isAdmin && u.id !== parseInt(session!.user.id) && (
                <BtnEliminar action={eliminarUsuario.bind(null, u.id)} mensaje={`¿Eliminar a ${u.nombre}?`} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RolBadge({ rol }: { rol: string }) {
  const isAdmin = rol === "ADMIN";
  return (
    <span style={{ fontSize: "0.65rem", fontWeight: 600, padding: "0.15rem 0.5rem", borderRadius: "20px",
      color: isAdmin ? "var(--color-azul)" : "var(--color-verde-sage)",
      background: isAdmin ? "rgba(41,128,185,0.12)" : "rgba(122,171,128,0.1)" }}>
      {rol}
    </span>
  );
}

function EstadoBadge({ estado }: { estado: string }) {
  const activo = estado === "ACTIVO";
  return (
    <span style={{ fontSize: "0.65rem", padding: "0.15rem 0.5rem", borderRadius: "20px",
      color: activo ? "var(--color-verde-brillante)" : "var(--color-texto-muted)",
      background: activo ? "rgba(106,190,112,0.1)" : "rgba(122,158,126,0.08)" }}>
      {estado}
    </span>
  );
}

const btnPrimary: React.CSSProperties   = { padding: "0.55rem 1.1rem", borderRadius: "6px", background: "var(--color-verde-medio)", color: "white", textDecoration: "none", fontSize: "0.85rem", fontWeight: 500, border: "none", cursor: "pointer" };
const btnOutline: React.CSSProperties   = { padding: "0.4rem 0.85rem", borderRadius: "6px", border: "1px solid var(--color-borde-claro)", color: "var(--color-texto-secundario)", textDecoration: "none", fontSize: "0.8rem" };
const btnSecondary: React.CSSProperties = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(41,128,185,0.15)", border: "1px solid rgba(41,128,185,0.3)", color: "#5dade2", textDecoration: "none", fontSize: "0.8rem" };
const btnDanger: React.CSSProperties    = { padding: "0.4rem 0.85rem", borderRadius: "6px", background: "rgba(192,57,43,0.12)", border: "1px solid rgba(192,57,43,0.3)", color: "var(--color-rojo)", fontSize: "0.8rem", cursor: "pointer" };
