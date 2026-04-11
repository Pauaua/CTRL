"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { UsuarioSchema, UsuarioEditSchema } from "@/lib/validations";
import { uploadFoto } from "@/lib/cloudinary";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Acceso denegado");
  return session;
}

export async function crearUsuario(formData: FormData) {
  await requireAdmin();

  const raw = {
    username: formData.get("username"),
    nombre: formData.get("nombre"),
    apellido: formData.get("apellido"),
    email: formData.get("email"),
    password: formData.get("password"),
    telefono: formData.get("telefono") || undefined,
    rol: formData.get("rol") || undefined,
    estado: formData.get("estado") || undefined,
  };

  const parsed = UsuarioSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { username, nombre, apellido, email, password, telefono, rol, estado } = parsed.data;

  const existe = await prisma.usuario.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { email: true, username: true },
  });
  if (existe?.email === email) return { error: "El email ya está registrado" };
  if (existe?.username === username) return { error: "El username ya está en uso" };

  const data: Record<string, unknown> = {
    username, nombre, apellido, email,
    password: await bcrypt.hash(password, 10),
    telefono,
    rol: rol ?? "MEMBER",
    estado: estado ?? "ACTIVO",
  };

  const foto = formData.get("foto") as File | null;
  if (foto && foto.size > 0) {
    if (foto.size > 5 * 1024 * 1024) return { error: "La foto no puede superar los 5MB" };
    data.fotoPerfil = await uploadFoto(foto);
  }

  await prisma.usuario.create({ data });

  revalidatePath("/usuarios");
  redirect("/usuarios");
}

export async function editarUsuario(id: number, formData: FormData) {
  await requireAdmin();

  const raw = {
    username: formData.get("username"),
    nombre: formData.get("nombre"),
    apellido: formData.get("apellido"),
    email: formData.get("email"),
    password: formData.get("password") || undefined,
    telefono: formData.get("telefono") || undefined,
    rol: formData.get("rol") || undefined,
    estado: formData.get("estado") || undefined,
  };

  const parsed = UsuarioEditSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, apellido, telefono, password, rol, estado } = parsed.data;

  const data: Record<string, unknown> = { nombre, apellido, telefono, rol, estado };

  if (password) {
    data.password = await bcrypt.hash(password, 10);
  }

  const foto = formData.get("foto") as File | null;
  if (foto && foto.size > 0) {
    if (foto.size > 5 * 1024 * 1024) return { error: "La foto no puede superar los 5MB" };
    data.fotoPerfil = await uploadFoto(foto);
  }

  await prisma.usuario.update({ where: { id }, data });

  revalidatePath("/usuarios");
  redirect(`/usuarios/${id}`);
}

export async function eliminarUsuario(id: number) {
  await requireAdmin();
  await prisma.usuario.delete({ where: { id } });
  revalidatePath("/usuarios");
  redirect("/usuarios");
}
