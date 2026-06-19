import { Router, Response } from "express";
import { db, journalEntriesTable } from "@workspace/db";
import { eq, and, gte, lte } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth";
import { GetJournalEntryParams, UpsertJournalEntryBody, UpsertJournalEntryParams, ListJournalEntriesQueryParams } from "@workspace/api-zod";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res: Response) => {
  const params = ListJournalEntriesQueryParams.safeParse(req.query);
  const userId = req.userId!;

  let entries;
  if (params.success && params.data.month) {
    // Filtre par mois : ex. "2026-06" → entre "2026-06-01" et "2026-06-31"
    const debut = `${params.data.month}-01`;
    const fin   = `${params.data.month}-31`;
    entries = await db.select().from(journalEntriesTable)
      .where(and(
        eq(journalEntriesTable.userId, userId),
        gte(journalEntriesTable.date, debut),
        lte(journalEntriesTable.date, fin)
      ));
  } else {
    entries = await db.select().from(journalEntriesTable)
      .where(eq(journalEntriesTable.userId, userId));
  }

  res.json(entries.map(formatEntry));
});

router.get("/:date", async (req: AuthRequest, res: Response) => {
  const dateStr = Array.isArray(req.params.date) ? req.params.date[0] : req.params.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    res.status(400).json({ error: "Invalid date format, use YYYY-MM-DD" });
    return;
  }

  const [entry] = await db.select().from(journalEntriesTable)
    .where(and(eq(journalEntriesTable.userId, req.userId!), eq(journalEntriesTable.date, dateStr)))
    .limit(1);

  if (!entry) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(formatEntry(entry));
});

router.put("/:date", async (req: AuthRequest, res: Response) => {
  const dateStr = Array.isArray(req.params.date) ? req.params.date[0] : req.params.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    res.status(400).json({ error: "Invalid date format" });
    return;
  }

  const parsed = UpsertJournalEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const userId = req.userId!;
  const [existing] = await db.select().from(journalEntriesTable)
    .where(and(eq(journalEntriesTable.userId, userId), eq(journalEntriesTable.date, dateStr)))
    .limit(1);

  let entry;
  if (existing) {
    [entry] = await db.update(journalEntriesTable)
      .set({
        feelings: parsed.data.feelings ?? existing.feelings,
        appointments: parsed.data.appointments ?? existing.appointments,
        todos: (parsed.data.todos as { text: string; done: boolean }[] | undefined) ?? existing.todos,
      })
      .where(eq(journalEntriesTable.id, existing.id))
      .returning();
  } else {
    [entry] = await db.insert(journalEntriesTable).values({
      userId,
      date: dateStr,
      feelings: parsed.data.feelings ?? [],
      appointments: parsed.data.appointments ?? [],
      todos: (parsed.data.todos as { text: string; done: boolean }[]) ?? [],
    }).returning();
  }

  res.json(formatEntry(entry));
});

function formatEntry(entry: typeof journalEntriesTable.$inferSelect) {
  return {
    id: entry.id,
    userId: entry.userId,
    date: entry.date,
    feelings: entry.feelings ?? [],
    appointments: entry.appointments ?? [],
    todos: entry.todos ?? [],
    createdAt: entry.createdAt.toISOString(),
  };
}

export { router as journalRouter };
