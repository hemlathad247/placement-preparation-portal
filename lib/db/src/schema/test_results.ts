import { pgTable, serial, integer, text, real, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const testResultsTable = pgTable("test_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  category: text("category").notNull(),
  score: real("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  timeTaken: integer("time_taken").notNull().default(0),
  feedback: text("feedback").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type TestResult = typeof testResultsTable.$inferSelect;
