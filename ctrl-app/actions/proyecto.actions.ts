"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ProyectoSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Acceso denegado");
}

export async function crearProyecto(formData: FormData) {
  await requireAdmin();

  const raw = {
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") || undefined,
    ubicacion: formData.get("ubicacion") || undefined,
    fechaInicio: formData.get("fechaInicio") || undefined,
    fechaFin: formData.get("fechaFin") || undefined,
    estado: formData.get("estado") || undefined,
    personaACargoId: formData.get("personaACargoId") || undefined,
  };

  const parsed = ProyectoSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, descripcion, ubicacion, fechaInicio, fechaFin, estado, personaACargoId } = parsed.data;

  await prisma.proyecto.create({
    data: {
      nombre,
      descripcion,
      ubicacion,
      fechaInicio: fechaInicio ? new Date(fechaInicio) : undefined,
      fechaFin: fechaFin ? new Date(fechaFin) : undefined,
      estado: estado ?? "INICIAL",
      personaACargoId: personaACargoId ? parseInt(personaACargoId) : undefined,
    },
  });

  revalidatePath("/proyectos");
  redirect("/proyectos");
}

export async function editarProyecto(id: number, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("No autorizado");

  const raw = {
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") || undefined,
    ubicacion: formData.get("ubicacion") || undefined,
    fechaInicio: formData.get("fechaInicio") || undefined,
    fechaFin: formData.get("fechaFin") || undefined,
    estado: formData.get("estado") || undefined,
    personaACargoId: formData.get("personaACargoId") || undefined,
  };

  const parsed = ProyectoSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Error de validación" };

  const { nombre, descripcion, ubicacion, fechaInicio, fechaFin, estado, personaACargoId } = parsed.data;

  await prisma.proyecto.update({
    where: { id },
    data: {
      nombre,
      descripcion,
      ubicacion,
      fechaInicio: fechaInicio ? new Date(fechaInicio) : null,
      fechaFin: fechaFin ? new Date(fechaFin) : null,
      estado,
      personaACargoId: personaACargoId ? parseInt(personaACargoId) : null,
    },
  });

  revalidatePath("/proyectos");
  redirect(`/proyectos/${id}`);
}

export async function eliminarProyecto(id: number) {
  await requireAdmin();
  await prisma.proyecto.delete({ where: { id } });
  revalidatePath("/proyectos");
  redirect("/proyectos");
}
