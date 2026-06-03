import { useState } from "react";
import { useListMaterials, useGetMaterial } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, BookOpen, ChevronLeft, FileText, Lightbulb, List, BookMarked } from "lucide-react";

const TOPICS = ["All", "Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Coding", "HR Interview", "Technical Interview", "Placement Tips"];

const typeConfig: Record<string, { label: string; icon: React.ComponentType<any>; color: string }> = {
  notes: { label: "Notes", icon: FileText, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  tips: { label: "Tips", icon: Lightbulb, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  cheatsheet: { label: "Cheatsheet", icon: List, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  guide: { label: "Guide", icon: BookMarked, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
};

export default function Materials() {
  const [topic, setTopic] = useState("");
  const [search, setSearch] = useState("");
  const [activeMaterialId, setActiveMaterialId] = useState<number | null>(null);

  const { data: materials, isLoading } = useListMaterials({ topic: topic || undefined, search: search || undefined });
  const { data: material } = useGetMaterial(activeMaterialId ?? 0, {
    query: { enabled: activeMaterialId !== null, queryKey: ["material", activeMaterialId] }
  });

  if (activeMaterialId && material) {
    const cfg = typeConfig[material.type] ?? typeConfig.notes;
    return (
      <Layout>
        <div className="max-w-3xl mx-auto space-y-6">
          <Button variant="ghost" size="sm" onClick={() => setActiveMaterialId(null)} className="gap-1">
            <ChevronLeft className="w-4 h-4" /> Back to Materials
          </Button>

          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge className={cfg.color}><cfg.icon className="w-3 h-3 mr-1" />{cfg.label}</Badge>
              <span className="text-sm text-muted-foreground">{material.topic}</span>
            </div>
            <h1 className="text-2xl font-bold">{material.title}</h1>
            {material.tags && (
              <div className="flex flex-wrap gap-2 mt-3">
                {material.tags.split(",").map(tag => (
                  <span key={tag} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{tag.trim()}</span>
                ))}
              </div>
            )}
          </div>

          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">{material.content}</pre>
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
          <h1 className="text-2xl font-bold">Study Materials</h1>
          <p className="text-muted-foreground text-sm mt-1">Notes, cheatsheets, guides, and tips organized by topic</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search materials..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>

        {/* Topic Filter */}
        <div className="flex flex-wrap gap-2">
          {TOPICS.map(t => (
            <button
              key={t}
              onClick={() => setTopic(t === "All" ? "" : t)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                (t === "All" && !topic) || topic === t
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {materials?.map(m => {
              const cfg = typeConfig[m.type] ?? typeConfig.notes;
              return (
                <div
                  key={m.id}
                  onClick={() => setActiveMaterialId(m.id)}
                  className="p-5 rounded-xl border border-border hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer bg-card group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                      <cfg.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <Badge className={cfg.color}>{cfg.label}</Badge>
                  </div>
                  <h3 className="font-semibold text-sm leading-snug mb-1.5 line-clamp-2">{m.title}</h3>
                  <p className="text-xs text-muted-foreground">{m.topic}</p>
                  {m.tags && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {m.tags.split(",").slice(0, 3).map(tag => (
                        <span key={tag} className="text-xs bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{tag.trim()}</span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {!materials?.length && (
              <div className="col-span-3 text-center py-16">
                <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-muted-foreground">No materials found.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
