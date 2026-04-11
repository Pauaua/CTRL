import { z } from "zod";

// ─── Cargo ────────────────────────────────────────────────────────────────────
// Cargo es específico de un proyecto (requiere proyectoId)
export const CargoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(100),
  descripcion: z.string().max(500).optional(),
  otros: z.string().max(500).optional(),
  proyectoId: z.string().min(1, "El proyecto es obligatorio"),
});

// ─── Usuario ──────────────────────────────────────────────────────────────────
// Ya no tiene cargoId ni proyectoId directos — eso se gestiona via ProyectoMiembro
export const UsuarioSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/, "Solo letras, números, puntos, guiones"),
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  telefono: z.string().optional(),
  rol: z.enum(["ADMIN", "MEMBER"]).optional(),
  estado: z.enum(["ACTIVO", "INACTIVO"]).optional(),
});

export const UsuarioEditSchema = UsuarioSchema.omit({ password: true }).extend({
  password: z.string().min(6).optional().or(z.literal("")),
});

// ─── Perfil ───────────────────────────────────────────────────────────────────
export const PerfilSchema = z.object({
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  telefono: z.string().optional(),
  password: z.string().min(6).optional().or(z.literal("")),
});

// ─── Proyecto ─────────────────────────────────────────────────────────────────
export const ProyectoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(150),
  descripcion: z.string().max(500).optional(),
  ubicacion: z.string().max(200).optional(),
  fechaInicio: z.string().optional(),
  fechaFin: z.string().optional(),
  estado: z.enum(["INICIAL", "EN_PROGRESO", "COMPLETADO", "CANCELADO"]).optional(),
  personaACargoId: z.string().optional(),
});

// ─── Tarea ────────────────────────────────────────────────────────────────────
// personaACargoId eliminado — las asignaciones son via TareaAsignacion (múltiples usuarios)
export const TareaSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(200),
  descripcion: z.string().max(1000).optional(),
  actividadesARealizar: z.string().max(2000).optional(),
  estado: z.enum(["PENDIENTE", "EN_PROGRESO", "COMPLETADA", "CANCELADA"]).optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA"]).optional(),
  fechaLimite: z.string().optional(),
  proyectoId: z.string().min(1, "El proyecto es obligatorio"),
  cargoId: z.string().optional(),
});

// ─── Asignación de miembro a proyecto ────────────────────────────────────────
export const ProyectoMiembroSchema = z.object({
  usuarioId: z.string().min(1, "El usuario es obligatorio"),
  proyectoId: z.string().min(1, "El proyecto es obligatorio"),
  cargoId: z.string().optional(),
});

// ─── Asignación de usuario a tarea ───────────────────────────────────────────
export const TareaAsignacionSchema = z.object({
  tareaId: z.string().min(1, "La tarea es obligatoria"),
  usuarioId: z.string().min(1, "El usuario es obligatorio"),
});

// ─── Registro público ─────────────────────────────────────────────────────────
export const RegistroSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/),
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  telefono: z.string().optional(),
});
