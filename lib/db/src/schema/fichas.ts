import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("engineer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

export const fichasTecnicasTable = pgTable("fichas_tecnicas", {
  id: serial("id").primaryKey(),
  serie: text("serie"),
  // Información del Cliente
  cliente: text("cliente"),
  direccion: text("direccion"),
  ciudad: text("ciudad"),
  estado: text("estado"),
  noCliente: text("no_cliente"),
  noProyecto: text("no_proyecto"),
  noContrato: text("no_contrato"),
  noOrdenServicio: text("no_orden_servicio"),
  // Información del Equipo
  equipo: text("equipo"),
  modelo: text("modelo"),
  marca: text("marca"),
  ubicacion: text("ubicacion"),
  admin: text("admin"),
  tipo: text("tipo"),
  // Características Técnicas - Mesa
  mesa: text("mesa"),
  alimentacion: text("alimentacion"),
  frecuencia: text("frecuencia"),
  corrienteMax: text("corriente_max"),
  potenciaEntrada: text("potencia_entrada"),
  alturaPisoTablero: text("altura_piso_tablero"),
  peso: text("peso"),
  capacidadCargaPaciente: text("capacidad_carga_paciente"),
  // Tablero
  tablero: text("tablero"),
  columna: text("columna"),
  autoseguimiento: text("autoseguimiento"),
  // Generador
  generador: text("generador"),
  potencia: text("potencia"),
  kvp: text("kvp"),
  alimentacionElectrica: text("alimentacion_electrica"),
  otros: text("otros"),
  // Tubo de Rayos X
  tuboPotencia: text("tubo_potencia"),
  tensionMax: text("tension_max"),
  velocidadAnodo: text("velocidad_anodo"),
  pfFino: text("pf_fino"),
  pfGrueso: text("pf_grueso"),
  capacidadEnfriamiento: text("capacidad_enfriamiento"),
  serieInserto: text("serie_inserto"),
  serieHousing: text("serie_housing"),
  // Condiciones Ambientales
  rangoTemperaturaAmbiente: text("rango_temperatura_ambiente"),
  humedadRelativa: text("humedad_relativa"),
  presionAtmosferica: text("presion_atmosferica"),
  // Equipos adicionales
  equiposAdicionalesNombre: text("equipos_adicionales_nombre"),
  // Fechas
  fechaTerminoInstalacion: text("fecha_termino_instalacion"),
  finGarantiaProgramada: text("fin_garantia_programada"),
  // Meta
  status: text("status").notNull().default("draft"),
  engineerId: text("engineer_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFichaSchema = createInsertSchema(fichasTecnicasTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFicha = z.infer<typeof insertFichaSchema>;
export type FichaTecnica = typeof fichasTecnicasTable.$inferSelect;

export const fichaPhotosTable = pgTable("ficha_photos", {
  id: serial("id").primaryKey(),
  fichaId: integer("ficha_id").notNull().references(() => fichasTecnicasTable.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  filename: text("filename").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFichaPhotoSchema = createInsertSchema(fichaPhotosTable).omit({ id: true, createdAt: true });
export type InsertFichaPhoto = z.infer<typeof insertFichaPhotoSchema>;
export type FichaPhoto = typeof fichaPhotosTable.$inferSelect;

export const mantenimientosTable = pgTable("mantenimientos", {
  id: serial("id").primaryKey(),
  fichaId: integer("ficha_id").notNull().references(() => fichasTecnicasTable.id, { onDelete: "cascade" }),
  mesAnio: text("mes_anio").notNull(),
  mes: text("mes").notNull(),
  anio: integer("anio").notNull(),
  programada: text("programada"),
  cumple: text("cumple"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMantenimientoSchema = createInsertSchema(mantenimientosTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMantenimiento = z.infer<typeof insertMantenimientoSchema>;
export type Mantenimiento = typeof mantenimientosTable.$inferSelect;

export const bitacoraTable = pgTable("bitacora", {
  id: serial("id").primaryKey(),
  fichaId: integer("ficha_id").notNull().references(() => fichasTecnicasTable.id, { onDelete: "cascade" }),
  fecha: text("fecha").notNull(),
  descripcion: text("descripcion").notNull(),
  ordenServicio: text("orden_servicio"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBitacoraSchema = createInsertSchema(bitacoraTable).omit({ id: true, createdAt: true });
export type InsertBitacora = z.infer<typeof insertBitacoraSchema>;
export type BitacoraEntry = typeof bitacoraTable.$inferSelect;
