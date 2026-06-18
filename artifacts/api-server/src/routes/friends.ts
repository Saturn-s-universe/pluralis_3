import { Router, Response } from "express";
import { db, friendsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth";
import { CreateFriendBody, UpdateFriendBody, UpdateFriendParams, DeleteFriendParams } from "@workspace/api-zod";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res: Response) => {
  const friends = await db.select().from(friendsTable).where(eq(friendsTable.userId, req.userId!));
  res.json(friends.map(formatFriend));
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = CreateFriendBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [friend] = await db.insert(friendsTable).values({
    userId: req.userId!,
    ...parsed.data,
  }).returning();

  res.status(201).json(formatFriend(friend));
});

router.patch("/:id", async (req: AuthRequest, res: Response) => {
  const params = UpdateFriendParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateFriendBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [friend] = await db.update(friendsTable)
    .set(parsed.data)
    .where(and(eq(friendsTable.id, params.data.id), eq(friendsTable.userId, req.userId!)))
    .returning();

  if (!friend) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatFriend(friend));
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const params = DeleteFriendParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(friendsTable)
    .where(and(eq(friendsTable.id, params.data.id), eq(friendsTable.userId, req.userId!)));

  res.json({ status: "ok" });
});

function formatFriend(f: typeof friendsTable.$inferSelect) {
  return {
    id: f.id,
    userId: f.userId,
    name: f.name,
    description: f.description,
    createdAt: f.createdAt.toISOString(),
  };
}

export { router as friendsRouter };
