import { Router, type IRouter } from "express";
import { eq, and, desc, sql } from "drizzle-orm";
import { db, fichasTecnicasTable, fichaPhotosTable, mantenimientosTable, bitacoraTable, usersTable } from "@workspace/db";
import { loadUser, requireAuth } from "../middlewares/requireAuth";
import {
  GetFichasQueryParams,
  GetFichasResponse,
  CreateFichaBody,
  GetFichaParams,
  GetFichaResponse,
  UpdateFichaParams,
  UpdateFichaBody,
  UpdateFichaResponse,
  DeleteFichaParams,
  DeleteFichaResponse,
  AddFichaPhotoParams,
  AddFichaPhotoBody,
  DeleteFichaPhotoParams,
  DeleteFichaPhotoResponse,
  GetFichaMantenimientosParams,
  GetFichaMantenimientosResponse,
  UpsertMantenimientoParams,
  UpsertMantenimientoBody,
  UpsertMantenimientoResponse,
  GetFichaBitacoraParams,
  GetFichaBitacoraResponse,
  CreateBitacoraEntryParams,
  CreateBitacoraEntryBody,
  DeleteBitacoraEntryParams,
  DeleteBitacoraEntryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichFicha(ficha: typeof fichasTecnicasTable.$inferSelect) {
  const photos = await db.select().from(fichaPhotosTable).where(eq(fichaPhotosTable.fichaId, ficha.id));
  const engineer = await db.select().from(usersTable).where(eq(usersTable.clerkId, ficha.engineerId)).then(r => r[0]);
  return {
    ...ficha,
    photos,
    engineerName: engineer?.name ?? null,
  };
}

// GET /fichas
router.get("/fichas", loadUser, async (req, res): Promise<void> => {
  const currentUser = (req as any).currentUser;
  const qp = GetFichasQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }

  let query = db.select().from(fichasTecnicasTable);
  const conditions = [];

  // Engineers can only see their own fichas
  if (currentUser.role === "engineer") {
    conditions.push(eq(fichasTecnicasTable.engineerId, currentUser.clerkId));
  } else if (qp.data.engineerId) {
    conditions.push(eq(fichasTecnicasTable.engineerId, qp.data.engineerId));
  }

  if (qp.data.status) {
    conditions.push(eq(fichasTecnicasTable.status, qp.data.status));
  }

  const fichas = await (conditions.length > 0
    ? query.where(and(...conditions)).orderBy(desc(fichasTecnicasTable.createdAt))
    : query.orderBy(desc(fichasTecnicasTable.createdAt)));

  const enriched = await Promise.all(fichas.map(enrichFicha));
  res.json(GetFichasResponse.parse(enriched));
});

// POST /fichas
router.post("/fichas", loadUser, async (req, res): Promise<void> => {
  const currentUser = (req as any).currentUser;
  const parsed = CreateFichaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ficha] = await db
    .insert(fichasTecnicasTable)
    .values({
      ...parsed.data,
      engineerId: currentUser.clerkId,
      status: parsed.data.status ?? "draft",
    })
    .returning();

  res.status(201).json(GetFichaResponse.parse({ ...ficha, photos: [], engineerName: currentUser.name }));
});

// GET /fichas/:id
router.get("/fichas/:id", loadUser, async (req, res): Promise<void> => {
  const params = GetFichaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ficha] = await db.select().from(fichasTecnicasTable).where(eq(fichasTecnicasTable.id, params.data.id));
  if (!ficha) {
    res.status(404).json({ error: "Ficha not found" });
    return;
  }

  const currentUser = (req as any).currentUser;
  if (currentUser.role === "engineer" && ficha.engineerId !== currentUser.clerkId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const enriched = await enrichFicha(ficha);
  res.json(GetFichaResponse.parse(enriched));
});

// PATCH /fichas/:id
router.patch("/fichas/:id", loadUser, async (req, res): Promise<void> => {
  const params = UpdateFichaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateFichaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(fichasTecnicasTable).where(eq(fichasTecnicasTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Ficha not found" });
    return;
  }

  const currentUser = (req as any).currentUser;
  if (currentUser.role === "engineer" && existing.engineerId !== currentUser.clerkId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [updated] = await db
    .update(fichasTecnicasTable)
    .set(parsed.data)
    .where(eq(fichasTecnicasTable.id, params.data.id))
    .returning();

  const enriched = await enrichFicha(updated);
  res.json(UpdateFichaResponse.parse(enriched));
});

// DELETE /fichas/:id
router.delete("/fichas/:id", loadUser, async (req, res): Promise<void> => {
  const params = DeleteFichaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db.select().from(fichasTecnicasTable).where(eq(fichasTecnicasTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Ficha not found" });
    return;
  }

  const currentUser = (req as any).currentUser;
  if (currentUser.role === "engineer" && existing.engineerId !== currentUser.clerkId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  await db.delete(fichasTecnicasTable).where(eq(fichasTecnicasTable.id, params.data.id));
  res.json(DeleteFichaResponse.parse({ success: true }));
});

// POST /fichas/:id/photos
router.post("/fichas/:id/photos", loadUser, async (req, res): Promise<void> => {
  const params = AddFichaPhotoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ficha] = await db.select().from(fichasTecnicasTable).where(eq(fichasTecnicasTable.id, params.data.id));
  if (!ficha) {
    res.status(404).json({ error: "Ficha not found" });
    return;
  }

  const currentUser = (req as any).currentUser;
  if (currentUser.role === "engineer" && ficha.engineerId !== currentUser.clerkId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const parsed = AddFichaPhotoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Use dataUrl if provided (base64 image), otherwise use the url field
  const photoUrl = parsed.data.dataUrl ?? parsed.data.url;

  const [photo] = await db
    .insert(fichaPhotosTable)
    .values({
      fichaId: params.data.id,
      url: photoUrl,
      filename: parsed.data.filename,
    })
    .returning();

  res.status(201).json(photo);
});

// DELETE /fichas/:id/photos/:photoId
router.delete("/fichas/:id/photos/:photoId", loadUser, async (req, res): Promise<void> => {
  const params = DeleteFichaPhotoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(fichaPhotosTable).where(eq(fichaPhotosTable.id, params.data.photoId));
  res.json(DeleteFichaPhotoResponse.parse({ success: true }));
});

// GET /fichas/:id/mantenimientos
router.get("/fichas/:id/mantenimientos", loadUser, async (req, res): Promise<void> => {
  const params = GetFichaMantenimientosParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entries = await db
    .select()
    .from(mantenimientosTable)
    .where(eq(mantenimientosTable.fichaId, params.data.id))
    .orderBy(mantenimientosTable.anio, mantenimientosTable.mes);

  res.json(GetFichaMantenimientosResponse.parse(entries));
});

// POST /fichas/:id/mantenimientos
router.post("/fichas/:id/mantenimientos", loadUser, async (req, res): Promise<void> => {
  const params = UpsertMantenimientoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpsertMantenimientoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Upsert by fichaId + mesAnio
  const existing = await db
    .select()
    .from(mantenimientosTable)
    .where(and(eq(mantenimientosTable.fichaId, params.data.id), eq(mantenimientosTable.mesAnio, parsed.data.mesAnio)));

  let result;
  if (existing.length > 0) {
    const [updated] = await db
      .update(mantenimientosTable)
      .set({ programada: parsed.data.programada ?? null, cumple: parsed.data.cumple ?? null })
      .where(eq(mantenimientosTable.id, existing[0].id))
      .returning();
    result = updated;
  } else {
    const [created] = await db
      .insert(mantenimientosTable)
      .values({
        fichaId: params.data.id,
        mesAnio: parsed.data.mesAnio,
        mes: parsed.data.mes,
        anio: parsed.data.anio,
        programada: parsed.data.programada ?? null,
        cumple: parsed.data.cumple ?? null,
      })
      .returning();
    result = created;
  }

  res.json(UpsertMantenimientoResponse.parse(result));
});

// GET /fichas/:id/bitacora
router.get("/fichas/:id/bitacora", loadUser, async (req, res): Promise<void> => {
  const params = GetFichaBitacoraParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const entries = await db
    .select()
    .from(bitacoraTable)
    .where(eq(bitacoraTable.fichaId, params.data.id))
    .orderBy(desc(bitacoraTable.fecha));

  res.json(GetFichaBitacoraResponse.parse(entries));
});

// POST /fichas/:id/bitacora
router.post("/fichas/:id/bitacora", loadUser, async (req, res): Promise<void> => {
  const params = CreateBitacoraEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateBitacoraEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db
    .insert(bitacoraTable)
    .values({
      fichaId: params.data.id,
      fecha: parsed.data.fecha,
      descripcion: parsed.data.descripcion,
      ordenServicio: parsed.data.ordenServicio ?? null,
    })
    .returning();

  res.status(201).json(entry);
});

// DELETE /fichas/:id/bitacora/:entryId
router.delete("/fichas/:id/bitacora/:entryId", loadUser, async (req, res): Promise<void> => {
  const params = DeleteBitacoraEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(bitacoraTable).where(eq(bitacoraTable.id, params.data.entryId));
  res.json(DeleteBitacoraEntryResponse.parse({ success: true }));
});

export default router;
