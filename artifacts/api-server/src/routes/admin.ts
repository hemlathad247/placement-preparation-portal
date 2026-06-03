import { Router, type IRouter } from "express";
import { db, usersTable, testResultsTable, questionsTable } from "@workspace/db";
import { eq, desc, sql, gte } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

router.get("/admin/students", requireAdmin, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).where(eq(usersTable.role, "student"))
    .orderBy(desc(usersTable.createdAt));

  const results = await db.select({
    userId: testResultsTable.userId,
    avgScore: sql<number>`avg(${testResultsTable.score})`.as("avg_score"),
    testsCount: sql<number>`count(*)`.as("tests_count"),
    totalPoints: sql<number>`sum(${testResultsTable.score})`.as("total_points"),
  }).from(testResultsTable).groupBy(testResultsTable.userId);

  const statsMap = new Map(results.map(r => [r.userId, r]));

  res.json(users.map(u => {
    const stats = statsMap.get(u.id);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      college: u.college,
      branch: u.branch,
      testsCount: Number(stats?.testsCount ?? 0),
      averageScore: Math.round(Number(stats?.avgScore ?? 0) * 10) / 10,
      totalPoints: Math.round(Number(stats?.totalPoints ?? 0)),
      createdAt: u.createdAt.toISOString(),
    };
  }));
});

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const [{ total: totalStudents }] = await db.select({ total: sql<number>`count(*)` })
    .from(usersTable).where(eq(usersTable.role, "student"));

  const [{ total: totalQuestions }] = await db.select({ total: sql<number>`count(*)` })
    .from(questionsTable);

  const [{ total: totalTests, avg: avgScore }] = await db.select({
    total: sql<number>`count(*)`,
    avg: sql<number>`avg(${testResultsTable.score})`,
  }).from(testResultsTable);

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const [{ total: studentsThisWeek }] = await db.select({ total: sql<number>`count(*)` })
    .from(usersTable).where(gte(usersTable.createdAt, oneWeekAgo));

  const [{ total: testsThisWeek }] = await db.select({ total: sql<number>`count(*)` })
    .from(testResultsTable).where(gte(testResultsTable.createdAt, oneWeekAgo));

  res.json({
    totalStudents: Number(totalStudents),
    totalQuestions: Number(totalQuestions),
    totalTests: Number(totalTests),
    avgScoreAllTime: Math.round(Number(avgScore ?? 0) * 10) / 10,
    studentsThisWeek: Number(studentsThisWeek),
    testsThisWeek: Number(testsThisWeek),
  });
});

export default router;
