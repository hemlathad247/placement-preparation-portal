import { Router, type IRouter } from "express";
import { db, questionsTable } from "@workspace/db";
import { eq, and, ilike, count, sql } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

router.get("/questions/stats", async (_req, res): Promise<void> => {
  const rows = await db.select().from(questionsTable);

  const byCat: Record<string, number> = {};
  const byDiff: Record<string, number> = {};
  for (const q of rows) {
    byCat[q.category] = (byCat[q.category] ?? 0) + 1;
    byDiff[q.difficulty] = (byDiff[q.difficulty] ?? 0) + 1;
  }

  res.json({
    total: rows.length,
    byCategory: Object.entries(byCat).map(([category, count]) => ({ category, count })),
    byDifficulty: Object.entries(byDiff).map(([difficulty, count]) => ({ difficulty, count })),
  });
});

router.get("/questions", async (req, res): Promise<void> => {
  const { category, difficulty, search, limit = "20", offset = "0" } = req.query as Record<string, string>;

  let query = db.select().from(questionsTable);
  const conditions: any[] = [];

  if (category) conditions.push(eq(questionsTable.category, category as any));
  if (difficulty) conditions.push(eq(questionsTable.difficulty, difficulty as any));
  if (search) conditions.push(ilike(questionsTable.text, `%${search}%`));

  const rows = await query.where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(parseInt(limit))
    .offset(parseInt(offset));

  const [{ value: total }] = await db.select({ value: count() }).from(questionsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json({
    questions: rows.map(q => ({
      ...q,
      options: JSON.parse(q.options),
      createdAt: q.createdAt.toISOString(),
    })),
    total: Number(total),
  });
});

router.get("/questions/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [q] = await db.select().from(questionsTable).where(eq(questionsTable.id, id));
  if (!q) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  res.json({ ...q, options: JSON.parse(q.options), createdAt: q.createdAt.toISOString() });
});

router.post("/questions", requireAdmin, async (req, res): Promise<void> => {
  const { text, category, difficulty, options, correctAnswer, explanation, topic, tags } = req.body;

  if (!text || !category || !difficulty || !options || correctAnswer === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [q] = await db.insert(questionsTable).values({
    text,
    category,
    difficulty,
    options: JSON.stringify(options),
    correctAnswer,
    explanation: explanation ?? null,
    topic: topic ?? null,
    tags: tags ?? null,
  }).returning();

  res.status(201).json({ ...q, options: JSON.parse(q.options), createdAt: q.createdAt.toISOString() });
});

export default router;
