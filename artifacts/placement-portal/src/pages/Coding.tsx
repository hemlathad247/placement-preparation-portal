import { useState } from "react";
import { useListQuestions } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Code2, ChevronLeft, Lightbulb, CheckCircle } from "lucide-react";

const TOPICS = ["Algorithms", "Data Structures", "Python", "OOP", "OS Concepts", "Web Development"];

const diffColor: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export default function Coding() {
  const [difficulty, setDifficulty] = useState("");
  const [search, setSearch] = useState("");
  const [activeQ, setActiveQ] = useState<any | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const { data, isLoading } = useListQuestions({ category: "coding" as any, difficulty: (difficulty || undefined) as any, search: search || undefined, limit: 50 });

  if (activeQ) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto space-y-6">
          <Button variant="ghost" size="sm" onClick={() => { setActiveQ(null); setShowSolution(false); }} className="gap-1">
            <ChevronLeft className="w-4 h-4" /> Back to Problems
          </Button>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge className={diffColor[activeQ.difficulty]}>{activeQ.difficulty}</Badge>
              {activeQ.topic && <span className="text-sm text-muted-foreground">{activeQ.topic}</span>}
            </div>

            <Card className="border-border">
              <CardContent className="pt-6">
                <h2 className="text-lg font-semibold mb-4 leading-snug whitespace-pre-wrap">{activeQ.text}</h2>
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Options:</p>
                  {activeQ.options.map((opt: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 text-sm">
                      <span className="font-semibold text-muted-foreground flex-shrink-0">{String.fromCharCode(65 + i)}.</span>
                      <span>{opt}</span>
                      {i === activeQ.correctAnswer && showSolution && (
                        <CheckCircle className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0 mt-0.5" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {!showSolution ? (
              <Button onClick={() => setShowSolution(true)} variant="outline" className="gap-2">
                <Lightbulb className="w-4 h-4" />
                Reveal Answer & Explanation
              </Button>
            ) : (
              <Card className="border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Correct Answer: {String.fromCharCode(65 + activeQ.correctAnswer)}. {activeQ.options[activeQ.correctAnswer]}
                    </span>
                  </div>
                  {activeQ.explanation && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{activeQ.explanation}</p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Coding Practice</h1>
          <p className="text-muted-foreground text-sm mt-1">Programming concepts, algorithms, and data structures</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search problems..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex gap-2">
            {["", "easy", "medium", "hard"].map(d => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-3 py-2 rounded-lg text-sm border transition-all ${
                  difficulty === d
                    ? d ? diffColor[d] + " border-current" : "bg-foreground text-background border-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/40"
                }`}
              >
                {d ? d.charAt(0).toUpperCase() + d.slice(1) : "All"}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          {["easy", "medium", "hard"].map(d => {
            const count = data?.questions?.filter(q => q.difficulty === d).length ?? 0;
            return (
              <div key={d} className={`px-4 py-2 rounded-lg text-sm font-medium ${diffColor[d]}`}>
                {d.charAt(0).toUpperCase() + d.slice(1)}: {count}
              </div>
            );
          })}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-3">
            {data?.questions?.map((q, idx) => (
              <div
                key={q.id}
                onClick={() => { setActiveQ(q); setShowSolution(false); }}
                className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer bg-card group"
              >
                <span className="text-sm font-mono text-muted-foreground w-8 flex-shrink-0">#{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-snug line-clamp-2">{q.text}</p>
                  {q.topic && <p className="text-xs text-muted-foreground mt-0.5">{q.topic}</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge className={diffColor[q.difficulty]}>{q.difficulty}</Badge>
                  <Code2 className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            ))}
            {!data?.questions?.length && (
              <div className="text-center py-16">
                <Code2 className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-muted-foreground">No problems found.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
