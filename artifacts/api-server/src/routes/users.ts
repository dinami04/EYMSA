import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { requireAuth, requireAdmin } from "../middlewares/requireAuth";
import {
  GetMeResponse,
  GetUsersResponseItem,
  CreateUserBody,
  UpdateUserRoleBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeUser(u: any) {
  return {
    ...u,
    createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt,
    updatedAt: u.updatedAt instanceof Date ? u.updatedAt.toISOString() : u.updatedAt,
  };
}

// Get current user profile
router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as any).clerkId as string;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(GetMeResponse.parse(serializeUser(user)));
});

// List all users (admin only)
router.get("/users", requireAdmin, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(users.map(u => GetUsersResponseItem.parse(serializeUser(u))));
});

// Create or update user profile (called after Clerk sign-in)
router.post("/users", requireAuth, async (req, res): Promise<void> => {
  const clerkId = (req as any).clerkId as string;
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Upsert user
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  if (existing) {
    const [updated] = await db
      .update(usersTable)
      .set({ name: parsed.data.name, email: parsed.data.email })
      .where(eq(usersTable.clerkId, clerkId))
      .returning();
    res.json(GetMeResponse.parse(serializeUser(updated)));
    return;
  }

  const [newUser] = await db
    .insert(usersTable)
    .values({
      clerkId,
      email: parsed.data.email,
      name: parsed.data.name,
      role: parsed.data.role ?? "engineer",
    })
    .returning();
  res.json(GetMeResponse.parse(serializeUser(newUser)));
});

// Update user role (admin only)
router.patch("/users/:userId/role", requireAdmin, async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const parsed = UpdateUserRoleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ role: parsed.data.role })
    .where(eq(usersTable.clerkId, userId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(GetMeResponse.parse(serializeUser(updated)));
});

export default router;
