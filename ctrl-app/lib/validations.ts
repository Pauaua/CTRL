import { z } from "zod";

export const CargoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(100),
  descripcion: z.string().max(500).optional(),
  tareasPrincipales: z.string().max(1000).optional(),
  tareasSecundarias: z.string().max(1000).optional(),
  otros: z.string().max(500).optional(),
});

export const UsuarioSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/, "Solo letras, números, puntos, guiones"),
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  telefono: z.string().optional(),
  rol: z.enum(["ADMIN", "MEMBER"]).optional(),
  estado: z.enum(["ACTIVO", "INACTIVO"]).optional(),
  cargoId: z.string().optional(),
  proyectoId: z.string().optional(),
});

export const UsuarioEditSchema = UsuarioSchema.omit({ password: true }).extend({
  password: z.string().min(6).optional().or(z.literal("")),
});

export const PerfilSchema = z.object({
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  telefono: z.string().optional(),
  password: z.string().min(6).optional().or(z.literal("")),
});

export const ProyectoSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(150),
  descripcion: z.string().max(500).optional(),
  ubicacion: z.string().max(200).optional(),
  fechaInicio: z.string().optional(),
  fechaFin: z.string().optional(),
  estado: z.enum(["INICIAL", "EN_DESARROLLO", "AVANZADA", "FINALIZADA"]).optional(),
  personaACargoId: z.string().optional(),
});

export const TareaSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio"),
  actividadesARealizar: z.string().optional(),
  proyectoId: z.string().min(1, "El proyecto es obligatorio"),
  personaACargoId: z.string().optional(),
});

export const RegistroSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/),
  nombre: z.string().min(2).max(100),
  apellido: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  telefono: z.string().optional(),
});
