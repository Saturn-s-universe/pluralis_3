import { Router, Response } from "express";
import { db, foldersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth";
import { CreateFolderBody, UpdateFolderBody, UpdateFolderParams, DeleteFolderParams } from "@workspace/api-zod";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res: Response) => {
  const folders = await db.select().from(foldersTable).where(eq(foldersTable.userId, req.userId!));
  res.json(folders.map(formatFolder));
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = CreateFolderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [folder] = await db.insert(foldersTable).values({
    userId: req.userId!,
    ...parsed.data,
  }).returning();

  res.status(201).json(formatFolder(folder));
});

router.patch("/:id", async (req: AuthRequest, res: Response) => {
  const params = UpdateFolderParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateFolderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [folder] = await db.update(foldersTable)
    .set(parsed.data)
    .where(and(eq(foldersTable.id, params.data.id), eq(foldersTable.userId, req.userId!)))
    .returning();

  if (!folder) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatFolder(folder));
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const params = DeleteFolderParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(foldersTable)
    .where(and(eq(foldersTable.id, params.data.id), eq(foldersTable.userId, req.userId!)));

  res.json({ status: "ok" });
});

function formatFolder(f: typeof foldersTable.$inferSelect) {
  return {
    id: f.id,
    userId: f.userId,
    name: f.name,
    color: f.color,
    createdAt: f.createdAt.toISOString(),
  };
}

export { router as foldersRouter };
