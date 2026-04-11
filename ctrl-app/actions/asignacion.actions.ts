"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ProyectoMiembroSchema, TareaAsignacionSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Acceso denegado");
}

// ─── Membresías en proyecto ───────────────────────────────────────────────────

export async function asignarMiembro(formData: FormData) {
  await requireAdmin();

  const raw = {
    usuarioId: formData.get("usuarioId"),
    proyectoId: formData.get("proyectoId"),
    cargoId: formData.get("cargoId") || undefined,
  };

  const parsed = ProyectoMiembroSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { usuarioId, proyectoId, cargoId } = parsed.data;

  await prisma.proyectoMiembro.upsert({
    where: {
      usuarioId_proyectoId: {
        usuarioId: parseInt(usuarioId),
        proyectoId: parseInt(proyectoId),
      },
    },
    update: { cargoId: cargoId ? parseInt(cargoId) : null },
    create: {
      usuarioId: parseInt(usuarioId),
      proyectoId: parseInt(proyectoId),
      cargoId: cargoId ? parseInt(cargoId) : null,
    },
  });

  revalidatePath("/asignaciones");
  revalidatePath(`/proyectos/${proyectoId}`);
  return { ok: true };
}

export async function desasignarMiembro(usuarioId: number, proyectoId: number) {
  await requireAdmin();

  await prisma.proyectoMiembro.delete({
    where: { usuarioId_proyectoId: { usuarioId, proyectoId } },
  });

  revalidatePath("/asignaciones");
  revalidatePath(`/proyectos/${proyectoId}`);
  return { ok: true };
}

// ─── Asignaciones de tareas ───────────────────────────────────────────────────

export async function asignarUsuarioATarea(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("No autorizado");

  const raw = {
    tareaId: formData.get("tareaId"),
    usuarioId: formData.get("usuarioId"),
  };

  const parsed = TareaAsignacionSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { tareaId, usuarioId } = parsed.data;

  await prisma.tareaAsignacion.upsert({
    where: {
      tareaId_usuarioId: {
        tareaId: parseInt(tareaId),
        usuarioId: parseInt(usuarioId),
      },
    },
    update: {},
    create: {
      tareaId: parseInt(tareaId),
      usuarioId: parseInt(usuarioId),
    },
  });

  revalidatePath(`/tareas/${tareaId}`);
  return { ok: true };
}

export async function desasignarUsuarioDeTarea(tareaId: number, usuarioId: number) {
  const session = await auth();
  if (!session) throw new Error("No autorizado");

  await prisma.tareaAsignacion.delete({
    where: { tareaId_usuarioId: { tareaId, usuarioId } },
  });

  revalidatePath(`/tareas/${tareaId}`);
  return { ok: true };
}
