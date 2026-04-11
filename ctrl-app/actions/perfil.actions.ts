"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { PerfilSchema } from "@/lib/validations";
import { uploadFoto } from "@/lib/cloudinary";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function actualizarPerfil(formData: FormData) {
  const session = await auth();
  if (!session) return { error: "No autorizado" };

  const id = parseInt(session.user.id);

  const raw = {
    nombre: formData.get("nombre"),
    apellido: formData.get("apellido"),
    telefono: formData.get("telefono") || undefined,
    password: formData.get("password") || undefined,
  };

  const parsed = PerfilSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, apellido, telefono, password } = parsed.data;

  const data: Record<string, unknown> = { nombre, apellido, telefono };

  if (password) {
    data.password = await bcrypt.hash(password, 10);
  }

  // Foto de perfil opcional
  const foto = formData.get("foto") as File | null;
  if (foto && foto.size > 0) {
    if (foto.size > 5 * 1024 * 1024) return { error: "La foto no puede superar los 5MB" };
    data.fotoPerfil = await uploadFoto(foto);
  }

  await prisma.usuario.update({ where: { id }, data });

  revalidatePath("/perfil");
  return { ok: true };
}
