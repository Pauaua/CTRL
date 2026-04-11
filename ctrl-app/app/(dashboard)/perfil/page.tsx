import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import PerfilForm from "./_components/PerfilForm";

export default async function PerfilPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const usuario = await prisma.usuario.findUnique({
    where: { id: parseInt(session.user.id) },
    select: { id: true, username: true, nombre: true, apellido: true, email: true, telefono: true, rol: true, fotoPerfil: true },
  });

  if (!usuario) redirect("/login");

  return <PerfilForm usuario={usuario} />;
}
