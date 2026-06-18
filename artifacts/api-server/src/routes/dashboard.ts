import { Router, Response } from "express";
import { db, altersTable, journalEntriesTable, friendsTable, foldersTable } from "@workspace/db";
import { eq, count, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth";

const router = Router();

router.use(requireAuth);

router.get("/stats", async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  const [alterCountResult] = await db.select({ count: count() }).from(altersTable).where(eq(altersTable.userId, userId));
  const [journalCountResult] = await db.select({ count: count() }).from(journalEntriesTable).where(eq(journalEntriesTable.userId, userId));
  const [friendCountResult] = await db.select({ count: count() }).from(friendsTable).where(eq(friendsTable.userId, userId));
  const [folderCountResult] = await db.select({ count: count() }).from(foldersTable).where(eq(foldersTable.userId, userId));

  const recentAlters = await db.select().from(altersTable)
    .where(eq(altersTable.userId, userId))
    .orderBy(desc(altersTable.createdAt))
    .limit(5);

  res.json({
    alterCount: Number(alterCountResult.count),
    journalCount: Number(journalCountResult.count),
    friendCount: Number(friendCountResult.count),
    folderCount: Number(folderCountResult.count),
    recentAlters: recentAlters.map(a => ({
      id: a.id,
      userId: a.userId,
      name: a.name,
      pronouns: a.pronouns,
      description: a.description,
      role: a.role,
      color: a.color,
      avatarUrl: a.avatarUrl,
      createdAt: a.createdAt.toISOString(),
    })),
  });
});

export { router as dashboardRouter };
