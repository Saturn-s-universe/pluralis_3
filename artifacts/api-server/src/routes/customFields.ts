import { Router, Response } from "express";
import { db, customFieldsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth";
import { CreateCustomFieldBody, UpdateCustomFieldBody, UpdateCustomFieldParams, DeleteCustomFieldParams } from "@workspace/api-zod";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res: Response) => {
  const fields = await db.select().from(customFieldsTable).where(eq(customFieldsTable.userId, req.userId!));
  res.json(fields.map(formatField));
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = CreateCustomFieldBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [field] = await db.insert(customFieldsTable).values({
    userId: req.userId!,
    ...parsed.data,
  }).returning();

  res.status(201).json(formatField(field));
});

router.patch("/:id", async (req: AuthRequest, res: Response) => {
  const params = UpdateCustomFieldParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateCustomFieldBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [field] = await db.update(customFieldsTable)
    .set(parsed.data)
    .where(and(eq(customFieldsTable.id, params.data.id), eq(customFieldsTable.userId, req.userId!)))
    .returning();

  if (!field) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatField(field));
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const params = DeleteCustomFieldParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(customFieldsTable)
    .where(and(eq(customFieldsTable.id, params.data.id), eq(customFieldsTable.userId, req.userId!)));

  res.json({ status: "ok" });
});

function formatField(f: typeof customFieldsTable.$inferSelect) {
  return {
    id: f.id,
    userId: f.userId,
    name: f.name,
    fieldType: f.fieldType,
    options: f.options,
    createdAt: f.createdAt.toISOString(),
  };
}

export { router as customFieldsRouter };
