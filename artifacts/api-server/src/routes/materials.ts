import { Router, type IRouter } from "express";
import { db, materialsTable } from "@workspace/db";
import { eq, and, or, ilike } from "drizzle-orm";

const router: IRouter = Router();

router.get("/materials", async (req, res): Promise<void> => {
  const { topic, search } = req.query as Record<string, string>;

  const conditions: any[] = [];
  if (topic) conditions.push(eq(materialsTable.topic, topic));
  if (search) {
    conditions.push(or(
      ilike(materialsTable.title, `%${search}%`),
      ilike(materialsTable.topic, `%${search}%`),
      ilike(materialsTable.tags, `%${search}%`)
    ));
  }

  const rows = await db.select().from(materialsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(materialsTable.topic);

  res.json(rows.map(m => ({ ...m, createdAt: m.createdAt.toISOString() })));
});

router.get("/materials/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [m] = await db.select().from(materialsTable).where(eq(materialsTable.id, id));
  if (!m) {
    res.status(404).json({ error: "Material not found" });
    return;
  }

  res.json({ ...m, createdAt: m.createdAt.toISOString() });
});

export default router;
