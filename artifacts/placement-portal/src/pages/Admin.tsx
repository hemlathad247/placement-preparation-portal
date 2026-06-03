import { useState } from "react";
import { useGetAdminStats, useListStudents, useCreateQuestion, getGetAdminStatsQueryKey, getListStudentsQueryKey, getListQuestionsQueryKey } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, Users, Brain, ClipboardList, TrendingUp, Plus, CheckCircle, X, GraduationCap } from "lucide-react";

const CATEGORIES = [
  { value: "quantitative", label: "Quantitative Aptitude" },
  { value: "logical", label: "Logical Reasoning" },
  { value: "verbal", label: "Verbal Ability" },
  { value: "coding", label: "Coding" },
  { value: "interview_hr", label: "HR Interview" },
  { value: "interview_technical", label: "Technical Interview" },
];

const TABS = ["overview", "add_question", "students"] as const;
type Tab = typeof TABS[number];

export default function Admin() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [optionInputs, setOptionInputs] = useState(["", "", "", ""]);
  const [form, setForm] = useState({
    text: "", category: "quantitative", difficulty: "easy",
    correctAnswer: "0", explanation: "", topic: "", tags: ""
  });

  const { data: adminStats } = useGetAdminStats({ query: { queryKey: getGetAdminStatsQueryKey() } });
  const { data: students, isLoading: studentsLoading } = useListStudents({ query: { queryKey: getListStudentsQueryKey() } });

  const createMutation = useCreateQuestion({
    mutation: {
      onSuccess: () => {
        setSuccess("Question added successfully!");
        setError("");
        setForm({ text: "", category: "quantitative", difficulty: "easy", correctAnswer: "0", explanation: "", topic: "", tags: "" });
        setOptionInputs(["", "", "", ""]);
        qc.invalidateQueries({ queryKey: getListQuestionsQueryKey() });
        setTimeout(() => setSuccess(""), 3000);
      },
      onError: (err: any) => {
        setError(err?.response?.data?.error ?? "Failed to create question");
      },
    },
  });

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const opts = optionInputs.filter(o => o.trim());
    if (opts.length < 2) { setError("Add at least 2 options"); return; }
    const correct = parseInt(form.correctAnswer);
    if (correct >= opts.length) { setError("Correct answer index exceeds options count"); return; }
    createMutation.mutate({
      data: {
        text: form.text,
        category: form.category as any,
        difficulty: form.difficulty as any,
        options: opts,
        correctAnswer: correct,
        explanation: form.explanation || undefined,
        topic: form.topic || undefined,
        tags: form.tags || undefined,
      }
    });
  };

  const tabLabel: Record<Tab, string> = { overview: "Overview", add_question: "Add Question", students: "Students" };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">Manage questions and view student data</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
                tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tabLabel[t]}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Students", value: adminStats?.totalStudents ?? 0, icon: Users, color: "text-blue-500", sub: `+${adminStats?.studentsThisWeek ?? 0} this week` },
                { label: "Questions", value: adminStats?.totalQuestions ?? 0, icon: Brain, color: "text-purple-500", sub: "in question bank" },
                { label: "Tests Taken", value: adminStats?.totalTests ?? 0, icon: ClipboardList, color: "text-emerald-500", sub: `+${adminStats?.testsThisWeek ?? 0} this week` },
                { label: "Avg Score", value: `${adminStats?.avgScoreAllTime ?? 0}%`, icon: TrendingUp, color: "text-amber-500", sub: "all time" },
              ].map(({ label, value, icon: Icon, color, sub }) => (
                <Card key={label} className="border-border">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-2 rounded-lg bg-muted`}>
                        <Icon className={`w-4 h-4 ${color}`} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button onClick={() => setTab("add_question")} className="p-5 rounded-xl border border-dashed border-border hover:border-primary text-left transition-colors group">
                <Plus className="w-5 h-5 text-muted-foreground group-hover:text-primary mb-2 transition-colors" />
                <p className="font-medium group-hover:text-primary transition-colors">Add New Question</p>
                <p className="text-xs text-muted-foreground mt-0.5">Create aptitude, coding, or interview questions</p>
              </button>
              <button onClick={() => setTab("students")} className="p-5 rounded-xl border border-dashed border-border hover:border-primary text-left transition-colors group">
                <Users className="w-5 h-5 text-muted-foreground group-hover:text-primary mb-2 transition-colors" />
                <p className="font-medium group-hover:text-primary transition-colors">View Students</p>
                <p className="text-xs text-muted-foreground mt-0.5">Browse all registered students and their stats</p>
              </button>
            </div>
          </div>
        )}

        {/* Add Question */}
        {tab === "add_question" && (
          <Card className="border-border max-w-2xl">
            <CardHeader>
              <CardTitle className="text-base">Add New Question</CardTitle>
            </CardHeader>
            <CardContent>
              {success && <Alert className="mb-4 border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20"><AlertDescription className="text-emerald-700 dark:text-emerald-400">{success}</AlertDescription></Alert>}
              {error && <Alert variant="destructive" className="mb-4"><AlertDescription>{error}</AlertDescription></Alert>}
              <form onSubmit={handleAddQuestion} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Question Text *</Label>
                  <textarea
                    value={form.text}
                    onChange={e => setForm(f => ({ ...f, text: e.target.value }))}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[80px] resize-y"
                    placeholder="Enter the question..."
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Category *</Label>
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Difficulty *</Label>
                    <select
                      value={form.difficulty}
                      onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Options * (add 2-6 options)</Label>
                  {optionInputs.map((opt, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <span className="text-sm font-semibold text-muted-foreground w-5">{String.fromCharCode(65 + i)}.</span>
                      <Input
                        value={opt}
                        onChange={e => setOptionInputs(opts => opts.map((o, j) => j === i ? e.target.value : o))}
                        placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      />
                      {i > 1 && (
                        <button type="button" onClick={() => setOptionInputs(opts => opts.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  {optionInputs.length < 6 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setOptionInputs(o => [...o, ""])} className="gap-1">
                      <Plus className="w-3 h-3" /> Add Option
                    </Button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Correct Answer (0 = A, 1 = B, etc.) *</Label>
                  <Input
                    type="number"
                    min="0"
                    max={optionInputs.length - 1}
                    value={form.correctAnswer}
                    onChange={e => setForm(f => ({ ...f, correctAnswer: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Topic</Label>
                    <Input value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} placeholder="e.g. Speed & Distance" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tags</Label>
                    <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="e.g. math,algebra" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Explanation</Label>
                  <textarea
                    value={form.explanation}
                    onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[60px] resize-y"
                    placeholder="Explain the correct answer..."
                  />
                </div>

                <Button type="submit" disabled={createMutation.isPending} className="gap-2">
                  <Plus className="w-4 h-4" />
                  {createMutation.isPending ? "Adding..." : "Add Question"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Students */}
        {tab === "students" && (
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base">Registered Students ({students?.length ?? 0})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {studentsLoading ? (
                <div className="space-y-2 p-4">{[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />)}</div>
              ) : (
                <div className="divide-y divide-border">
                  {students?.map(s => (
                    <div key={s.id} className="flex items-center gap-4 px-6 py-4">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                        {s.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{s.name}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span>{s.email}</span>
                          {s.college && <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{s.college}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-right flex-shrink-0">
                        <div className="hidden sm:block text-center">
                          <p className="font-semibold">{s.testsCount}</p>
                          <p className="text-xs text-muted-foreground">Tests</p>
                        </div>
                        <div className="hidden sm:block text-center">
                          <p className="font-semibold">{s.averageScore}%</p>
                          <p className="text-xs text-muted-foreground">Avg</p>
                        </div>
                        <div className="text-center">
                          <p className="font-semibold text-primary">{s.totalPoints}</p>
                          <p className="text-xs text-muted-foreground">Points</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!students?.length && (
                    <div className="text-center py-12">
                      <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                      <p className="text-sm text-muted-foreground">No students registered yet</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
