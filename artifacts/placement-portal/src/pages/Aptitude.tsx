import { useState } from "react";
import { useListQuestions, useGetQuestionStats, useSubmitTest, getGetDashboardStatsQueryKey, getGetTestHistoryQueryKey } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { Search, ChevronRight, Brain, BookOpen, MessageSquare, CheckCircle, XCircle, ChevronLeft } from "lucide-react";

const CATEGORIES = [
  { value: "quantitative", label: "Quantitative Aptitude", icon: Brain },
  { value: "logical", label: "Logical Reasoning", icon: Brain },
  { value: "verbal", label: "Verbal Ability", icon: MessageSquare },
];

const DIFFICULTIES = ["easy", "medium", "hard"] as const;
type Difficulty = typeof DIFFICULTIES[number];

const diffColor: Record<Difficulty, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export default function Aptitude() {
  const qc = useQueryClient();
  const [category, setCategory] = useState<string>("quantitative");
  const [difficulty, setDifficulty] = useState<string>("");
  const [search, setSearch] = useState("");
  const [activeQuestion, setActiveQuestion] = useState<any | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);

  const { data: questionsData, isLoading } = useListQuestions({ category: category as any, difficulty: (difficulty || undefined) as any, search: search || undefined, limit: 30 });
  const { data: stats } = useGetQuestionStats();
  const submitMutation = useSubmitTest({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetTestHistoryQueryKey() });
      },
    },
  });

  const openQuestion = (q: any) => {
    setActiveQuestion(q);
    setSelected(null);
    setSubmitted(false);
    setStartTime(Date.now());
  };

  const handleSubmit = () => {
    if (selected === null || !activeQuestion) return;
    setSubmitted(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    submitMutation.mutate({
      data: {
        category: activeQuestion.category,
        answers: [{ questionId: activeQuestion.id, selectedOption: selected }],
        timeTaken,
      }
    });
  };

  if (activeQuestion) {
    const isCorrect = submitted && selected === activeQuestion.correctAnswer;
    const isWrong = submitted && selected !== activeQuestion.correctAnswer;

    return (
      <Layout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setActiveQuestion(null)} className="gap-1">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
            <div className="flex items-center gap-2">
              <Badge className={diffColor[activeQuestion.difficulty as Difficulty]}>{activeQuestion.difficulty}</Badge>
              <span className="text-sm text-muted-foreground">{activeQuestion.topic}</span>
            </div>
          </div>

          <Card className="border-border">
            <CardContent className="pt-6">
              <p className="text-base font-medium leading-relaxed mb-6 whitespace-pre-wrap">{activeQuestion.text}</p>
              <div className="space-y-3">
                {activeQuestion.options.map((opt: string, i: number) => {
                  let cls = "w-full text-left px-4 py-3 rounded-lg border border-border transition-all text-sm ";
                  if (!submitted) {
                    cls += selected === i ? "border-primary bg-primary/10 font-medium" : "hover:border-primary/40 hover:bg-accent";
                  } else {
                    if (i === activeQuestion.correctAnswer) cls += "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 font-medium";
                    else if (i === selected && i !== activeQuestion.correctAnswer) cls += "border-rose-500 bg-rose-50 dark:bg-rose-900/20";
                    else cls += "opacity-60";
                  }
                  return (
                    <button key={i} className={cls} onClick={() => !submitted && setSelected(i)} disabled={submitted}>
                      <span className="font-semibold mr-2 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className={`mt-6 p-4 rounded-lg border ${isCorrect ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20" : "border-rose-200 bg-rose-50 dark:bg-rose-900/20"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {isCorrect ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <XCircle className="w-5 h-5 text-rose-600" />}
                    <span className={`font-semibold ${isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                      {isCorrect ? "Correct!" : "Incorrect"}
                    </span>
                  </div>
                  {activeQuestion.explanation && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{activeQuestion.explanation}</p>
                  )}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                {!submitted ? (
                  <Button onClick={handleSubmit} disabled={selected === null} className="flex-1">
                    Submit Answer
                  </Button>
                ) : (
                  <Button onClick={() => setActiveQuestion(null)} variant="outline" className="flex-1">
                    Back to Questions
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Aptitude Practice</h1>
          <p className="text-muted-foreground text-sm mt-1">Practice Quantitative, Logical Reasoning, and Verbal Ability</p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setCategory(value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                category === value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search questions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setDifficulty("")}
              className={`px-3 py-2 rounded-lg text-sm border transition-all ${!difficulty ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:border-foreground/40"}`}
            >
              All
            </button>
            {DIFFICULTIES.map(d => (
              <button
                key={d}
                onClick={() => setDifficulty(difficulty === d ? "" : d)}
                className={`px-3 py-2 rounded-lg text-sm border transition-all ${difficulty === d ? diffColor[d] + " border-current" : "border-border text-muted-foreground hover:border-foreground/40"}`}
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Questions Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{questionsData?.total ?? 0} questions found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {questionsData?.questions?.map((q) => (
                <div
                  key={q.id}
                  onClick={() => openQuestion(q)}
                  className="p-4 rounded-xl border border-border hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer bg-card group"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Badge className={diffColor[q.difficulty as Difficulty]}>{q.difficulty}</Badge>
                      {q.topic && <span className="text-xs text-muted-foreground">{q.topic}</span>}
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                  </div>
                  <p className="text-sm font-medium leading-snug line-clamp-3">{q.text}</p>
                  <p className="text-xs text-muted-foreground mt-2">{q.options.length} options</p>
                </div>
              ))}
            </div>
            {!questionsData?.questions?.length && (
              <div className="text-center py-16">
                <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-muted-foreground">No questions found. Try adjusting the filters.</p>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
