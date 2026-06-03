import { useState, useEffect, useRef } from "react";
import { useGetMockTest, useSubmitTest, getGetDashboardStatsQueryKey, getGetTestHistoryQueryKey } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Clock, Target, ChevronRight, ChevronLeft, AlertCircle } from "lucide-react";

const CONFIGS = [
  { label: "Quick Practice", count: 10, category: "quantitative", duration: 15, desc: "10 Quantitative questions · 15 min" },
  { label: "Logical Reasoning", count: 10, category: "logical", duration: 15, desc: "10 Logical questions · 15 min" },
  { label: "Verbal Ability", count: 10, category: "verbal", duration: 15, desc: "10 Verbal questions · 15 min" },
  { label: "Coding MCQ", count: 10, category: "coding", duration: 20, desc: "10 Coding questions · 20 min" },
  { label: "Full Aptitude Test", count: 20, category: undefined, duration: 30, desc: "20 mixed questions · 30 min" },
];

const diffColor: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export default function MockTest() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<typeof CONFIGS[0] | null>(null);
  const [active, setActive] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<any | null>(null);
  const startRef = useRef<number>(0);

  const { data: mockTest, refetch } = useGetMockTest(
    { count: selected?.count ?? 10, category: (selected?.category ?? undefined) as any },
    { query: { enabled: false, queryKey: ["mock-test-inactive"] } }
  );

  const submitMutation = useSubmitTest({
    mutation: {
      onSuccess: (data) => {
        setResult(data);
        qc.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetTestHistoryQueryKey() });
      },
    },
  });

  useEffect(() => {
    if (!active || !mockTest) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [active, mockTest]);

  const startTest = async () => {
    const { data } = await refetch();
    if (data) {
      setActive(true);
      setCurrentIdx(0);
      setAnswers({});
      setTimeLeft((selected!.duration) * 60);
      startRef.current = Date.now();
      setResult(null);
    }
  };

  const handleSubmit = (auto = false) => {
    if (!mockTest || !selected) return;
    setActive(false);
    const timeTaken = Math.round((Date.now() - startRef.current) / 1000);
    const answersArr = mockTest.questions.map((q) => ({
      questionId: q.id,
      selectedOption: answers[q.id] ?? -1,
    }));
    submitMutation.mutate({
      data: { category: selected.category ?? "mixed", answers: answersArr, timeTaken }
    });
  };

  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
  const progress = mockTest ? ((currentIdx + 1) / mockTest.questions.length) * 100 : 0;
  const answered = Object.keys(answers).length;

  // Result screen
  if (result) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center py-8">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${result.score >= 60 ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-rose-100 dark:bg-rose-900/30"}`}>
              <span className={`text-2xl font-bold ${result.score >= 60 ? "text-emerald-600" : "text-rose-600"}`}>{result.score.toFixed(0)}%</span>
            </div>
            <h2 className="text-2xl font-bold">{result.score >= 80 ? "Excellent!" : result.score >= 60 ? "Good Job!" : "Keep Practicing!"}</h2>
            <p className="text-muted-foreground mt-1">{result.correctAnswers} / {result.totalQuestions} correct</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <p className="text-2xl font-bold text-emerald-600">{result.correctAnswers}</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </CardContent>
            </Card>
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <p className="text-2xl font-bold text-rose-600">{result.totalQuestions - result.correctAnswers}</p>
                <p className="text-xs text-muted-foreground">Wrong</p>
              </CardContent>
            </Card>
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <p className="text-2xl font-bold text-primary">{fmt(result.timeTaken)}</p>
                <p className="text-xs text-muted-foreground">Time taken</p>
              </CardContent>
            </Card>
          </div>

          {result.feedback && result.feedback.length > 0 && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-base">Question Review</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.feedback.map((f: any, i: number) => {
                    const q = mockTest?.questions.find(q => q.id === f.questionId);
                    return (
                      <div key={i} className={`p-3 rounded-lg border text-sm ${f.isCorrect ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-900/10" : "border-rose-200 bg-rose-50 dark:bg-rose-900/10"}`}>
                        <p className="font-medium line-clamp-2">{q?.text}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Your: {q?.options[f.selectedOption] ?? "Not answered"} · Correct: {q?.options[f.correctAnswer]}
                        </p>
                        {f.explanation && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{f.explanation}</p>}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button onClick={() => { setResult(null); setSelected(null); }} variant="outline" className="flex-1">Back to Tests</Button>
            <Button onClick={() => { setResult(null); startTest(); }} className="flex-1">Retry Test</Button>
          </div>
        </div>
      </Layout>
    );
  }

  // Active test
  if (active && mockTest) {
    const q = mockTest.questions[currentIdx];
    const pct = timeLeft / ((selected?.duration ?? 30) * 60);

    return (
      <Layout>
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Timer bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Question {currentIdx + 1} of {mockTest.questions.length}</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono font-semibold text-sm ${timeLeft < 60 ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" : "bg-muted text-foreground"}`}>
              <Clock className="w-4 h-4" />
              {fmt(timeLeft)}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{answered} answered</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>

          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Badge className={diffColor[q.difficulty]}>{q.difficulty}</Badge>
                {q.topic && <span className="text-xs text-muted-foreground">{q.topic}</span>}
              </div>
              <p className="text-base font-medium leading-relaxed mb-6 whitespace-pre-wrap">{q.text}</p>
              <div className="space-y-3">
                {q.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => setAnswers(a => ({ ...a, [q.id]: i }))}
                    className={`w-full text-left px-4 py-3 rounded-lg border transition-all text-sm ${
                      answers[q.id] === i
                        ? "border-primary bg-primary/10 font-medium"
                        : "border-border hover:border-primary/40 hover:bg-accent"
                    }`}
                  >
                    <span className="font-semibold mr-2 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
                    {opt}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0} className="gap-1">
              <ChevronLeft className="w-4 h-4" /> Prev
            </Button>
            {currentIdx < mockTest.questions.length - 1 ? (
              <Button onClick={() => setCurrentIdx(i => i + 1)} className="flex-1 gap-1">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={() => handleSubmit()} className="flex-1" variant="default">
                Submit Test ({answered}/{mockTest.questions.length} answered)
              </Button>
            )}
          </div>

          {/* Question grid */}
          <div className="flex flex-wrap gap-2 pt-2">
            {mockTest.questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIdx(i)}
                className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                  i === currentIdx ? "bg-primary text-primary-foreground" :
                  answers[mockTest.questions[i].id] !== undefined ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <Button variant="outline" onClick={() => handleSubmit()} className="w-full gap-2 text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
            Submit Early
          </Button>
        </div>
      </Layout>
    );
  }

  // Selection screen
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Mock Tests</h1>
          <p className="text-muted-foreground text-sm mt-1">Timed tests that simulate real placement exam conditions</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONFIGS.map((config) => (
            <div
              key={config.label}
              onClick={() => setSelected(config)}
              className={`p-5 rounded-xl border cursor-pointer transition-all ${
                selected?.label === config.label
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/50 hover:shadow-sm bg-card"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <ClipboardList className="w-5 h-5 text-primary" />
                </div>
                {selected?.label === config.label && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground text-xs">✓</span>
                  </div>
                )}
              </div>
              <h3 className="font-semibold mb-1">{config.label}</h3>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Target className="w-3 h-3" />{config.count} questions</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{config.duration} min</span>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{selected.label}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{selected.desc}</p>
                </div>
                <Button onClick={startTest} className="gap-2">
                  Start Test <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
