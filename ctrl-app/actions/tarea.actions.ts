"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { TareaSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Acceso denegado");
}

export async function crearTarea(formData: FormData) {
  await requireAdmin();

  const raw = {
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") || undefined,
    actividadesARealizar: formData.get("actividadesARealizar") || undefined,
    estado: formData.get("estado") || undefined,
    prioridad: formData.get("prioridad") || undefined,
    fechaLimite: formData.get("fechaLimite") || undefined,
    proyectoId: formData.get("proyectoId"),
    cargoId: formData.get("cargoId") || undefined,
  };

  const parsed = TareaSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, descripcion, actividadesARealizar, estado, prioridad, fechaLimite, proyectoId, cargoId } = parsed.data;

  const tarea = await prisma.tarea.create({
    data: {
      nombre,
      descripcion,
      actividadesARealizar,
      estado: estado ?? "PENDIENTE",
      prioridad: prioridad ?? "MEDIA",
      fechaLimite: fechaLimite ? new Date(fechaLimite) : undefined,
      proyectoId: parseInt(proyectoId),
      cargoId: cargoId ? parseInt(cargoId) : undefined,
    },
  });

  revalidatePath("/tareas");
  redirect(`/tareas/${tarea.id}`);
}

export async function editarTarea(id: number, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("No autorizado");

  const raw = {
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") || undefined,
    actividadesARealizar: formData.get("actividadesARealizar") || undefined,
    estado: formData.get("estado") || undefined,
    prioridad: formData.get("prioridad") || undefined,
    fechaLimite: formData.get("fechaLimite") || undefined,
    proyectoId: formData.get("proyectoId"),
    cargoId: formData.get("cargoId") || undefined,
  };

  const parsed = TareaSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, descripcion, actividadesARealizar, estado, prioridad, fechaLimite, proyectoId, cargoId } = parsed.data;

  await prisma.tarea.update({
    where: { id },
    data: {
      nombre,
      descripcion,
      actividadesARealizar,
      estado,
      prioridad,
      fechaLimite: fechaLimite ? new Date(fechaLimite) : null,
      proyectoId: parseInt(proyectoId),
      cargoId: cargoId ? parseInt(cargoId) : null,
    },
  });

  revalidatePath("/tareas");
  redirect(`/tareas/${id}`);
}

export async function eliminarTarea(id: number) {
  await requireAdmin();
  await prisma.tarea.delete({ where: { id } });
  revalidatePath("/tareas");
  redirect("/tareas");
}
