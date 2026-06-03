import { useGetLeaderboard, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Trophy, Medal, TrendingUp, Target, Users } from "lucide-react";

export default function Leaderboard() {
  const { user } = useAuth();
  const { data: leaderboard, isLoading } = useGetLeaderboard({ limit: 50 });

  const myEntry = leaderboard?.find(e => e.userId === user?.id);

  const rankColor = (rank: number) => {
    if (rank === 1) return "text-yellow-500";
    if (rank === 2) return "text-slate-400";
    if (rank === 3) return "text-amber-600";
    return "text-muted-foreground";
  };

  const rankBg = (rank: number) => {
    if (rank === 1) return "bg-yellow-100 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800";
    if (rank === 2) return "bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700";
    if (rank === 3) return "bg-amber-100 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800";
    return "bg-card border-border";
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Leaderboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Top students ranked by total points across all tests</p>
        </div>

        {/* My Rank card */}
        {myEntry && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold flex-shrink-0">
                  {user?.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Your Rank</p>
                  <p className="text-xl font-bold">#{myEntry.rank} — {user?.name}</p>
                  <p className="text-sm text-muted-foreground">{myEntry.college ?? user?.college ?? "—"}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-2xl font-bold text-primary">{myEntry.totalPoints}</p>
                  <p className="text-xs text-muted-foreground">total points</p>
                  <p className="text-xs text-muted-foreground">{myEntry.averageScore}% avg</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top 3 */}
        {!isLoading && leaderboard && leaderboard.length >= 3 && (
          <div className="grid grid-cols-3 gap-4">
            {[leaderboard[1], leaderboard[0], leaderboard[2]].map((entry, idx) => {
              if (!entry) return null;
              const podiumHeight = idx === 1 ? "h-28" : "h-20";
              return (
                <div key={entry.userId} className="text-center">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary mx-auto mb-2">
                    {entry.name[0]}
                  </div>
                  <p className="text-sm font-semibold truncate">{entry.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{entry.college ?? "—"}</p>
                  <p className={`text-lg font-bold mt-1 ${rankColor(entry.rank)}`}>{entry.totalPoints}pts</p>
                  <div className={`${podiumHeight} mt-2 rounded-t-lg ${entry.rank === 1 ? "bg-yellow-400/80 dark:bg-yellow-500/50" : entry.rank === 2 ? "bg-slate-300/80 dark:bg-slate-600/50" : "bg-amber-600/60 dark:bg-amber-700/50"} flex items-end justify-center pb-2`}>
                    <span className={`text-2xl font-black ${rankColor(entry.rank)}`}>#{entry.rank}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full table */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4" />
              All Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {[...Array(10)].map((_, i) => <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />)}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {leaderboard?.map((entry) => (
                  <div
                    key={entry.userId}
                    className={`flex items-center gap-4 px-6 py-4 transition-colors ${entry.userId === user?.id ? "bg-primary/5" : "hover:bg-muted/30"}`}
                  >
                    <span className={`w-8 text-center font-bold text-sm flex-shrink-0 ${rankColor(entry.rank)}`}>
                      {entry.rank <= 3 ? ["🥇","🥈","🥉"][entry.rank - 1] : `#${entry.rank}`}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                      {entry.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${entry.userId === user?.id ? "text-primary" : ""}`}>
                        {entry.name} {entry.userId === user?.id && <span className="text-xs text-muted-foreground">(you)</span>}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{entry.college ?? "—"}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm flex-shrink-0">
                      <div className="text-center hidden sm:block">
                        <p className="font-semibold">{entry.testsCount}</p>
                        <p className="text-xs text-muted-foreground">Tests</p>
                      </div>
                      <div className="text-center hidden sm:block">
                        <p className="font-semibold">{entry.averageScore}%</p>
                        <p className="text-xs text-muted-foreground">Avg</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-primary">{entry.totalPoints}</p>
                        <p className="text-xs text-muted-foreground">Points</p>
                      </div>
                    </div>
                  </div>
                ))}
                {!leaderboard?.length && (
                  <div className="text-center py-16">
                    <Trophy className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                    <p className="text-muted-foreground">No rankings yet. Take a test to appear here!</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
