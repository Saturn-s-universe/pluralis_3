import { Router, Response } from "express";
import { db, altersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth";
import { CreateAlterBody, UpdateAlterBody, GetAlterParams, UpdateAlterParams, DeleteAlterParams } from "@workspace/api-zod";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res: Response) => {
  const alters = await db.select().from(altersTable).where(eq(altersTable.userId, req.userId!));
  res.json(alters.map(formatAlter));
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = CreateAlterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [alter] = await db.insert(altersTable).values({
    userId: req.userId!,
    ...parsed.data,
  }).returning();

  res.status(201).json(formatAlter(alter));
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  const params = GetAlterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [alter] = await db.select().from(altersTable)
    .where(and(eq(altersTable.id, params.data.id), eq(altersTable.userId, req.userId!)))
    .limit(1);

  if (!alter) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatAlter(alter));
});

router.patch("/:id", async (req: AuthRequest, res: Response) => {
  const params = UpdateAlterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateAlterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [alter] = await db.update(altersTable)
    .set(parsed.data)
    .where(and(eq(altersTable.id, params.data.id), eq(altersTable.userId, req.userId!)))
    .returning();

  if (!alter) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatAlter(alter));
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const params = DeleteAlterParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(altersTable)
    .where(and(eq(altersTable.id, params.data.id), eq(altersTable.userId, req.userId!)));

  res.json({ status: "ok" });
});

function formatAlter(alter: typeof altersTable.$inferSelect) {
  return {
    id: alter.id,
    userId: alter.userId,
    name: alter.name,
    pronouns: alter.pronouns,
    description: alter.description,
    role: alter.role,
    color: alter.color,
    avatarUrl: alter.avatarUrl,
    createdAt: alter.createdAt.toISOString(),
  };
}

export { router as altersRouter };
