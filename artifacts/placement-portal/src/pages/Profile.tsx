import { useState } from "react";
import { useGetProfile, useUpdateProfile, useGetTestHistory, getGetProfileQueryKey } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { User, Edit3, Save, X, GraduationCap, Link, Github, CheckCircle, XCircle, Clock, Target } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const catLabel: Record<string, string> = {
  quantitative: "Quantitative", logical: "Logical", verbal: "Verbal",
  coding: "Coding", interview_hr: "HR", interview_technical: "Technical",
};

const diffColor: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export default function Profile() {
  const { user, login } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const { data: profile, isLoading } = useGetProfile({ query: { queryKey: getGetProfileQueryKey() } });
  const { data: history } = useGetTestHistory();

  const updateMutation = useUpdateProfile({
    mutation: {
      onSuccess: (data) => {
        qc.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        setEditing(false);
        if (user) login({ ...user, name: data.name } as any, localStorage.getItem("token")!);
      },
    },
  });

  const startEdit = () => {
    setForm({
      name: profile?.name ?? "",
      college: profile?.college ?? "",
      branch: profile?.branch ?? "",
      graduationYear: profile?.graduationYear?.toString() ?? "",
      bio: profile?.bio ?? "",
      linkedinUrl: profile?.linkedinUrl ?? "",
      githubUrl: profile?.githubUrl ?? "",
    });
    setEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate({
      data: {
        name: form.name,
        college: form.college,
        branch: form.branch,
        graduationYear: form.graduationYear ? parseInt(form.graduationYear) : undefined,
        bio: form.bio,
        linkedinUrl: form.linkedinUrl,
        githubUrl: form.githubUrl,
      }
    });
  };

  if (isLoading) {
    return <Layout><div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />)}</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Profile</h1>
          {!editing && (
            <Button variant="outline" size="sm" onClick={startEdit} className="gap-2">
              <Edit3 className="w-4 h-4" /> Edit Profile
            </Button>
          )}
        </div>

        {/* Profile Card */}
        <Card className="border-border">
          <CardContent className="pt-6">
            {!editing ? (
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary">
                    {profile?.name?.[0]}
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <h2 className="text-xl font-bold">{profile?.name}</h2>
                    <p className="text-muted-foreground text-sm">{profile?.email}</p>
                    <Badge className="mt-1 capitalize">{profile?.role}</Badge>
                  </div>
                  {(profile?.college || profile?.branch) && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <GraduationCap className="w-4 h-4" />
                      <span>{profile?.college}{profile?.branch && ` · ${profile.branch}`}</span>
                      {profile?.graduationYear && <span>· Class of {profile.graduationYear}</span>}
                    </div>
                  )}
                  {profile?.bio && <p className="text-sm text-muted-foreground">{profile.bio}</p>}
                  <div className="flex gap-3">
                    {profile?.linkedinUrl && (
                      <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                        <Link className="w-3 h-3" /> LinkedIn
                      </a>
                    )}
                    {profile?.githubUrl && (
                      <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                        <Github className="w-3 h-3" /> GitHub
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Full Name</Label>
                    <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>College</Label>
                    <Input value={form.college} onChange={e => setForm(f => ({ ...f, college: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Branch</Label>
                    <Input value={form.branch} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Graduation Year</Label>
                    <Input type="number" value={form.graduationYear} onChange={e => setForm(f => ({ ...f, graduationYear: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Bio</Label>
                  <Input value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself..." />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>LinkedIn URL</Label>
                    <Input value={form.linkedinUrl} onChange={e => setForm(f => ({ ...f, linkedinUrl: e.target.value }))} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>GitHub URL</Label>
                    <Input value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/..." />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button onClick={handleSave} disabled={updateMutation.isPending} className="gap-2">
                    <Save className="w-4 h-4" />
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)} className="gap-2">
                    <X className="w-4 h-4" /> Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="border-border text-center">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold text-primary">{profile?.testsCount ?? 0}</p>
              <p className="text-xs text-muted-foreground">Tests Taken</p>
            </CardContent>
          </Card>
          <Card className="border-border text-center">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold">{profile?.averageScore ?? 0}%</p>
              <p className="text-xs text-muted-foreground">Avg Score</p>
            </CardContent>
          </Card>
          <Card className="border-border text-center">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold text-primary">{profile?.totalPoints ?? 0}</p>
              <p className="text-xs text-muted-foreground">Total Points</p>
            </CardContent>
          </Card>
        </div>

        {/* Test History */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base">Test History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!history?.length ? (
              <div className="text-center py-12">
                <Target className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">No tests taken yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {history?.map(r => (
                  <div key={r.id} className="flex items-center gap-4 px-6 py-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${r.score >= 60 ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-rose-100 dark:bg-rose-900/30"}`}>
                      {r.score >= 60
                        ? <CheckCircle className="w-4 h-4 text-emerald-600" />
                        : <XCircle className="w-4 h-4 text-rose-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{catLabel[r.category] ?? r.category}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{Math.floor(r.timeTaken / 60)}m {r.timeTaken % 60}s</span>
                        <span>{r.correctAnswers}/{r.totalQuestions} correct</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-lg font-bold ${r.score >= 60 ? "text-emerald-600" : "text-rose-600"}`}>{r.score.toFixed(0)}%</p>
                      <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString("en", { month: "short", day: "numeric" })}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
