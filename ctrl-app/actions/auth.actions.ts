"use server";

import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/lib/auth";
import { RegistroSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

export async function registro(formData: FormData) {
  const raw = {
    username: formData.get("username"),
    nombre: formData.get("nombre"),
    apellido: formData.get("apellido"),
    email: formData.get("email"),
    password: formData.get("password"),
    telefono: formData.get("telefono") || undefined,
  };

  const parsed = RegistroSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Error de validación" };
  }

  const { username, nombre, apellido, email, password, telefono } = parsed.data;

  const existe = await prisma.usuario.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { email: true, username: true },
  });

  if (existe?.email === email) return { error: "El email ya está registrado" };
  if (existe?.username === username) return { error: "El username ya está en uso" };

  const hash = await bcrypt.hash(password, 10);

  await prisma.usuario.create({
    data: { username, nombre, apellido, email, password: hash, telefono },
  });

  return { ok: true };
}

export async function login(formData: FormData) {
  try {
    await signIn("credentials", {
      identifier: formData.get("identifier"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "Credenciales incorrectas" };
    }
    throw err; // redirect lanza excepción internamente — hay que re-throwear
  }
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
