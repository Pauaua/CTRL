import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import UsuarioForm from "@/app/(dashboard)/usuarios/_components/UsuarioForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const usuario = await prisma.usuario.findUnique({
    where: { id: parseInt(id) },
    select: { id: true, username: true, nombre: true, apellido: true, email: true, telefono: true, rol: true, estado: true, fotoPerfil: true },
  });

  if (!usuario) notFound();

  return <UsuarioForm defaults={usuario} />;
}
