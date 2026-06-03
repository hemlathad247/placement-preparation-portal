import { useGetDashboardStats, useGetRecentActivity, useGetLeaderboard, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import {
  Brain, Code2, MessageSquare, ClipboardList, BookOpen,
  Trophy, TrendingUp, Target, Flame, Award, ArrowRight,
  Clock, CheckCircle
} from "lucide-react";

const catLabel: Record<string, string> = {
  quantitative: "Quantitative",
  logical: "Logical",
  verbal: "Verbal",
  coding: "Coding",
  interview_hr: "HR Interview",
  interview_technical: "Tech Interview",
};

const catIcon: Record<string, React.ComponentType<any>> = {
  quantitative: Brain,
  logical: Brain,
  verbal: MessageSquare,
  coding: Code2,
  interview_hr: MessageSquare,
  interview_technical: Code2,
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: activity } = useGetRecentActivity();
  const { data: leaderboard } = useGetLeaderboard({ limit: 5 });

  const quickLinks = [
    { href: "/aptitude", icon: Brain, label: "Aptitude", color: "text-blue-500" },
    { href: "/coding", icon: Code2, label: "Coding", color: "text-emerald-500" },
    { href: "/interview", icon: MessageSquare, label: "Interview", color: "text-purple-500" },
    { href: "/mock-test", icon: ClipboardList, label: "Mock Test", color: "text-amber-500" },
    { href: "/materials", icon: BookOpen, label: "Materials", color: "text-rose-500" },
    { href: "/leaderboard", icon: Trophy, label: "Leaderboard", color: "text-yellow-500" },
  ];

  const radarData = stats?.categoryBreakdown?.map(c => ({
    subject: catLabel[c.category] ?? c.category,
    score: c.averageScore,
    fullMark: 100,
  })) ?? [];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]}</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {user?.college ? `${user.college}${user.branch ? ` · ${user.branch}` : ""}` : "Track your placement preparation progress"}
            </p>
          </div>
          <Link href="/mock-test">
            <Button className="gap-2">
              <ClipboardList className="w-4 h-4" />
              Take Mock Test
            </Button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Tests Taken", value: stats?.testsCount ?? 0, icon: Target, sub: "total attempts" },
            { label: "Avg Score", value: `${stats?.averageScore ?? 0}%`, icon: TrendingUp, sub: "across all tests" },
            { label: "Total Points", value: stats?.totalPoints ?? 0, icon: Award, sub: "cumulative" },
            { label: "Global Rank", value: stats?.rank ? `#${stats.rank}` : "—", icon: Trophy, sub: "on leaderboard" },
          ].map(({ label, value, icon: Icon, sub }) => (
            <Card key={label} className="border-border">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</p>
                    <p className="text-2xl font-bold mt-1">{isLoading ? "—" : value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                  </div>
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts + Streak */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Score History */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader>
              <CardTitle className="text-base">Recent Score Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.recentScores?.length ? (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={stats.recentScores}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                      formatter={(v: any) => [`${v}%`, "Score"]}
                    />
                    <Area type="monotone" dataKey="score" stroke="hsl(221.2 83.2% 53.3%)" fill="url(#scoreGrad)" strokeWidth={2} dot={{ r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center">
                  <div className="text-center">
                    <Target className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                    <p className="text-sm text-muted-foreground">No tests taken yet</p>
                    <Link href="/aptitude"><Button size="sm" variant="outline" className="mt-3">Start Practicing</Button></Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Streak + Radar */}
          <div className="space-y-4">
            <Card className="border-border">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                  <Flame className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Study Streak</p>
                  <p className="text-3xl font-bold">{stats?.streak ?? 0} <span className="text-base font-normal text-muted-foreground">days</span></p>
                </div>
              </CardContent>
            </Card>

            {radarData.length > 0 && (
              <Card className="border-border">
                <CardHeader className="pb-0">
                  <CardTitle className="text-sm">Category Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={160}>
                    <RadarChart data={radarData}>
                      <PolarGrid className="stroke-border" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name="Score" dataKey="score" stroke="hsl(221.2 83.2% 53.3%)" fill="hsl(221.2 83.2% 53.3%)" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Quick Access + Leaderboard + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Access */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base">Quick Access</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {quickLinks.map(({ href, icon: Icon, label, color }) => (
                  <Link key={href} href={href}>
                    <div className="p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent transition-all cursor-pointer text-center group">
                      <Icon className={`w-5 h-5 mx-auto mb-1.5 ${color} group-hover:scale-110 transition-transform`} />
                      <p className="text-xs font-medium">{label}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Mini Leaderboard */}
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Leaderboard</CardTitle>
              <Link href="/leaderboard">
                <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">
                  View all <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboard?.slice(0, 5).map((entry) => (
                  <div key={entry.userId} className="flex items-center gap-3">
                    <span className={`text-xs font-bold w-5 text-center ${entry.rank <= 3 ? "text-amber-500" : "text-muted-foreground"}`}>
                      #{entry.rank}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                      {entry.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{entry.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{entry.college ?? "—"}</p>
                    </div>
                    <span className="text-xs font-semibold text-primary">{entry.totalPoints}pts</span>
                  </div>
                ))}
                {!leaderboard?.length && (
                  <p className="text-xs text-muted-foreground text-center py-4">No data yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activity?.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{item.userName}</p>
                      <p className="text-xs text-muted-foreground">
                        {catLabel[item.category] ?? item.category} · {item.score.toFixed(0)}%
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleDateString("en", { month: "short", day: "numeric" })}
                    </div>
                  </div>
                ))}
                {!activity?.length && (
                  <p className="text-xs text-muted-foreground text-center py-4">No activity yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
