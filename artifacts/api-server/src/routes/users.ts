import { Router, type IRouter } from "express";
import { db, usersTable, testResultsTable } from "@workspace/db";
import { eq, avg, count, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;

  const results = await db.select().from(testResultsTable).where(eq(testResultsTable.userId, user.id));
  const testsCount = results.length;
  const averageScore = testsCount > 0 ? results.reduce((s, r) => s + r.score, 0) / testsCount : 0;
  const totalPoints = results.reduce((s, r) => s + Math.round(r.score), 0);

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    college: user.college,
    branch: user.branch,
    graduationYear: user.graduationYear,
    bio: user.bio,
    linkedinUrl: user.linkedinUrl,
    githubUrl: user.githubUrl,
    testsCount,
    averageScore: Math.round(averageScore * 10) / 10,
    totalPoints,
    createdAt: user.createdAt.toISOString(),
  });
});

router.patch("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { name, college, branch, graduationYear, bio, linkedinUrl, githubUrl } = req.body;

  const updates: Record<string, any> = {};
  if (name !== undefined) updates.name = name;
  if (college !== undefined) updates.college = college;
  if (branch !== undefined) updates.branch = branch;
  if (graduationYear !== undefined) updates.graduationYear = graduationYear;
  if (bio !== undefined) updates.bio = bio;
  if (linkedinUrl !== undefined) updates.linkedinUrl = linkedinUrl;
  if (githubUrl !== undefined) updates.githubUrl = githubUrl;

  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, user.id)).returning();

  const results = await db.select().from(testResultsTable).where(eq(testResultsTable.userId, user.id));
  const testsCount = results.length;
  const averageScore = testsCount > 0 ? results.reduce((s, r) => s + r.score, 0) / testsCount : 0;
  const totalPoints = results.reduce((s, r) => s + Math.round(r.score), 0);

  res.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    college: updated.college,
    branch: updated.branch,
    graduationYear: updated.graduationYear,
    bio: updated.bio,
    linkedinUrl: updated.linkedinUrl,
    githubUrl: updated.githubUrl,
    testsCount,
    averageScore: Math.round(averageScore * 10) / 10,
    totalPoints,
    createdAt: updated.createdAt.toISOString(),
  });
});

router.get("/users/test-history", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const results = await db
    .select()
    .from(testResultsTable)
    .where(eq(testResultsTable.userId, user.id))
    .orderBy(desc(testResultsTable.createdAt))
    .limit(50);

  res.json(results.map(r => ({
    id: r.id,
    category: r.category,
    score: r.score,
    totalQuestions: r.totalQuestions,
    correctAnswers: r.correctAnswers,
    timeTaken: r.timeTaken,
    feedback: [],
    createdAt: r.createdAt.toISOString(),
  })));
});

export default router;
