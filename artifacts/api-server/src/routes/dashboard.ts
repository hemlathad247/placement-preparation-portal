import { Router, type IRouter } from "express";
import { db, testResultsTable, usersTable } from "@workspace/db";
import { eq, desc, sql, count } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;

  const results = await db.select().from(testResultsTable)
    .where(eq(testResultsTable.userId, user.id))
    .orderBy(desc(testResultsTable.createdAt));

  const testsCount = results.length;
  const averageScore = testsCount > 0 ? results.reduce((s, r) => s + r.score, 0) / testsCount : 0;
  const totalPoints = results.reduce((s, r) => s + Math.round(r.score), 0);

  const catMap: Record<string, { total: number; count: number }> = {};
  for (const r of results) {
    if (!catMap[r.category]) catMap[r.category] = { total: 0, count: 0 };
    catMap[r.category].total += r.score;
    catMap[r.category].count += 1;
  }
  const categoryBreakdown = Object.entries(catMap).map(([category, data]) => ({
    category,
    averageScore: Math.round((data.total / data.count) * 10) / 10,
    testsCount: data.count,
  }));

  const recentScores = results.slice(0, 10).map(r => ({
    date: r.createdAt.toISOString().split("T")[0],
    score: r.score,
    category: r.category,
  })).reverse();

  const allUserPoints = await db.select({
    userId: testResultsTable.userId,
    total: sql<number>`sum(${testResultsTable.score})`.as("total"),
  }).from(testResultsTable).groupBy(testResultsTable.userId).orderBy(sql`total DESC`);

  const myRankIdx = allUserPoints.findIndex(u => u.userId === user.id);
  const rank = myRankIdx >= 0 ? myRankIdx + 1 : allUserPoints.length + 1;

  const dates = results.map(r => r.createdAt.toDateString());
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (dates.includes(d.toDateString())) streak++;
    else if (i > 0) break;
  }

  res.json({
    testsCount,
    averageScore: Math.round(averageScore * 10) / 10,
    totalPoints,
    rank,
    categoryBreakdown,
    recentScores,
    streak,
  });
});

router.get("/dashboard/leaderboard", async (req, res): Promise<void> => {
  const { limit = "10" } = req.query as Record<string, string>;
  const lim = Math.min(parseInt(limit), 50);

  const rows = await db.select({
    userId: testResultsTable.userId,
    totalPoints: sql<number>`sum(${testResultsTable.score})`.as("total_points"),
    averageScore: sql<number>`avg(${testResultsTable.score})`.as("avg_score"),
    testsCount: sql<number>`count(*)`.as("tests_count"),
  }).from(testResultsTable)
    .groupBy(testResultsTable.userId)
    .orderBy(sql`total_points DESC`)
    .limit(lim);

  const userIds = rows.map(r => r.userId);
  const users = userIds.length > 0
    ? await db.select({ id: usersTable.id, name: usersTable.name, college: usersTable.college })
        .from(usersTable)
    : [];

  const userMap = new Map(users.map(u => [u.id, u]));

  const leaderboard = rows.map((r, idx) => {
    const u = userMap.get(r.userId);
    return {
      rank: idx + 1,
      userId: r.userId,
      name: u?.name ?? "Unknown",
      college: u?.college ?? null,
      totalPoints: Math.round(Number(r.totalPoints)),
      averageScore: Math.round(Number(r.averageScore) * 10) / 10,
      testsCount: Number(r.testsCount),
    };
  });

  res.json(leaderboard);
});

router.get("/dashboard/activity", async (req, res): Promise<void> => {
  const rows = await db.select({
    id: testResultsTable.id,
    userId: testResultsTable.userId,
    category: testResultsTable.category,
    score: testResultsTable.score,
    totalQuestions: testResultsTable.totalQuestions,
    correctAnswers: testResultsTable.correctAnswers,
    createdAt: testResultsTable.createdAt,
    name: usersTable.name,
  })
    .from(testResultsTable)
    .leftJoin(usersTable, eq(testResultsTable.userId, usersTable.id))
    .orderBy(desc(testResultsTable.createdAt))
    .limit(20);

  res.json(rows.map(r => ({
    id: r.id,
    userId: r.userId,
    userName: r.name ?? "Unknown",
    category: r.category,
    score: r.score,
    totalQuestions: r.totalQuestions,
    correctAnswers: r.correctAnswers,
    createdAt: r.createdAt.toISOString(),
  })));
});

export default router;
