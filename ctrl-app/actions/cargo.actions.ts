"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CargoSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Acceso denegado");
}

export async function crearCargo(formData: FormData) {
  await requireAdmin();

  const raw = {
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") || undefined,
    otros: formData.get("otros") || undefined,
    proyectoId: formData.get("proyectoId"),
  };

  const parsed = CargoSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, descripcion, otros, proyectoId } = parsed.data;
  const pid = parseInt(proyectoId);

  const existe = await prisma.cargo.findUnique({
    where: { nombre_proyectoId: { nombre, proyectoId: pid } },
  });
  if (existe) return { error: "Ya existe un cargo con ese nombre en este proyecto" };

  await prisma.cargo.create({ data: { nombre, descripcion, otros, proyectoId: pid } });

  revalidatePath("/cargos");
  redirect("/cargos");
}

export async function editarCargo(id: number, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("No autorizado");

  const raw = {
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") || undefined,
    otros: formData.get("otros") || undefined,
    proyectoId: formData.get("proyectoId"),
  };

  const parsed = CargoSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, descripcion, otros, proyectoId } = parsed.data;
  const pid = parseInt(proyectoId);

  // Verificar nombre único en el proyecto, ignorando el registro actual
  const existe = await prisma.cargo.findFirst({
    where: { nombre, proyectoId: pid, NOT: { id } },
  });
  if (existe) return { error: "Ya existe un cargo con ese nombre en este proyecto" };

  await prisma.cargo.update({ where: { id }, data: { nombre, descripcion, otros } });

  revalidatePath("/cargos");
  redirect(`/cargos/${id}`);
}

export async function eliminarCargo(id: number) {
  await requireAdmin();
  await prisma.cargo.delete({ where: { id } });
  revalidatePath("/cargos");
  redirect("/cargos");
}
