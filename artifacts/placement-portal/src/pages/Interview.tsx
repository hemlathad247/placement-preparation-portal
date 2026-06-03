import { useState } from "react";
import { useListQuestions } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare, ChevronDown, ChevronUp, User, Cpu } from "lucide-react";

const TABS = [
  { value: "interview_hr", label: "HR Interview", icon: User },
  { value: "interview_technical", label: "Technical Interview", icon: Cpu },
] as const;

const diffColor: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

function FAQItem({ q }: { q: any }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border border-border rounded-xl overflow-hidden cursor-pointer hover:border-primary/40 transition-colors"
      onClick={() => setOpen(o => !o)}
    >
      <div className="flex items-start justify-between p-4 gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Badge className={diffColor[q.difficulty]}>{q.difficulty}</Badge>
            {q.topic && <span className="text-xs text-muted-foreground">{q.topic}</span>}
          </div>
          <p className="text-sm font-medium leading-snug">{q.text}</p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />}
      </div>
      {open && (
        <div className="border-t border-border bg-muted/30 px-4 py-4">
          <p className="text-sm font-medium text-primary mb-2">Model Answer:</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{q.options[q.correctAnswer]}</p>
          {q.explanation && (
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground leading-relaxed">{q.explanation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Interview() {
  const [tab, setTab] = useState<"interview_hr" | "interview_technical">("interview_hr");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useListQuestions({ category: tab, search: search || undefined, limit: 50 });

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Interview Preparation</h1>
          <p className="text-muted-foreground text-sm mt-1">HR and Technical interview questions with detailed answers</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {TABS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                tab === value ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search questions..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>

        {tab === "interview_hr" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{data?.total ?? 0}</p>
              <p className="text-xs text-muted-foreground">Total Questions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">STAR</p>
              <p className="text-xs text-muted-foreground">Framework Approach</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">5 min</p>
              <p className="text-xs text-muted-foreground">Avg Preparation Time</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-3">
            {data?.questions?.map(q => <FAQItem key={q.id} q={q} />)}
            {!data?.questions?.length && (
              <div className="text-center py-16">
                <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-muted-foreground">No questions found.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
