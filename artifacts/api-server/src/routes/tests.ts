import { Router, type IRouter } from "express";
import { db, questionsTable, testResultsTable } from "@workspace/db";
import { eq, and, sql, inArray } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.get("/tests/mock", async (req, res): Promise<void> => {
  const { count = "20", category } = req.query as Record<string, string>;
  const limit = Math.min(parseInt(count), 50);

  const conditions: any[] = [];
  if (category) conditions.push(eq(questionsTable.category, category as any));

  const rows = await db.select().from(questionsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`RANDOM()`)
    .limit(limit);

  const questions = rows.map(q => ({
    ...q,
    options: JSON.parse(q.options),
    createdAt: q.createdAt.toISOString(),
  }));

  res.json({
    id: randomUUID(),
    questions,
    durationMinutes: Math.ceil(limit * 1.5),
    category: category ?? null,
  });
});

router.post("/tests/submit", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { category, answers, timeTaken = 0 } = req.body;

  if (!category || !answers || !Array.isArray(answers)) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const questionIds = answers.map((a: any) => a.questionId);
  const questions = await db.select().from(questionsTable).where(
    inArray(questionsTable.id, questionIds)
  );

  const qMap = new Map(questions.map(q => [q.id, q]));

  let correct = 0;
  const feedback = answers.map((a: any) => {
    const q = qMap.get(a.questionId);
    const isCorrect = q ? q.correctAnswer === a.selectedOption : false;
    if (isCorrect) correct++;
    return {
      questionId: a.questionId,
      isCorrect,
      selectedOption: a.selectedOption,
      correctAnswer: q?.correctAnswer ?? 0,
      explanation: q?.explanation ?? null,
    };
  });

  const score = answers.length > 0 ? (correct / answers.length) * 100 : 0;

  const [result] = await db.insert(testResultsTable).values({
    userId: user.id,
    category,
    score: Math.round(score * 10) / 10,
    totalQuestions: answers.length,
    correctAnswers: correct,
    timeTaken,
    feedback: JSON.stringify(feedback),
  }).returning();

  res.json({
    id: result.id,
    category: result.category,
    score: result.score,
    totalQuestions: result.totalQuestions,
    correctAnswers: result.correctAnswers,
    timeTaken: result.timeTaken,
    feedback,
    createdAt: result.createdAt.toISOString(),
  });
});

export default router;
