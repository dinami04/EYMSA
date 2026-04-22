import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, fichasTecnicasTable, usersTable } from "@workspace/db";
import { loadUser } from "../middlewares/requireAuth";
import {
  GetDashboardStatsResponse,
  GetRecentFichasResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/dashboard", loadUser, async (req, res): Promise<void> => {
  const currentUser = (req as any).currentUser;

  const allFichas = await db.select().from(fichasTecnicasTable).where(
    currentUser.role === "engineer" ? eq(fichasTecnicasTable.engineerId, currentUser.clerkId) : undefined
  );

  const totalFichas = allFichas.length;
  const fichasActivas = allFichas.filter(f => f.status === "active").length;
  const fichasDraft = allFichas.filter(f => f.status === "draft").length;
  const fichasArchivadas = allFichas.filter(f => f.status === "archived").length;

  const totalIngenieros = currentUser.role === "admin"
    ? (await db.select().from(usersTable).where(eq(usersTable.role, "engineer"))).length
    : 0;

  res.json(GetDashboardStatsResponse.parse({
    totalFichas,
    fichasActivas,
    fichasDraft,
    fichasArchivadas,
    totalIngenieros,
    mantenimientosProximos: 0,
  }));
});

router.get("/stats/recent", loadUser, async (req, res): Promise<void> => {
  const currentUser = (req as any).currentUser;

  const recentFichas = currentUser.role === "engineer"
    ? await db.select().from(fichasTecnicasTable)
        .where(eq(fichasTecnicasTable.engineerId, currentUser.clerkId))
        .orderBy(desc(fichasTecnicasTable.createdAt))
        .limit(5)
    : await db.select().from(fichasTecnicasTable)
        .orderBy(desc(fichasTecnicasTable.createdAt))
        .limit(5);

  const enriched = await Promise.all(recentFichas.map(async (ficha) => {
    const engineer = await db.select().from(usersTable).where(eq(usersTable.clerkId, ficha.engineerId)).then(r => r[0]);
    return { ...ficha, photos: [], engineerName: engineer?.name ?? null };
  }));

  res.json(GetRecentFichasResponse.parse(enriched));
});

export default router;
