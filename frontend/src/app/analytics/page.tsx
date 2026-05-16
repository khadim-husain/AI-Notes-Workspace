"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart2, Sparkles, FileText, Globe, TrendingUp, Zap, Activity, Target } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { analyticsService } from "@/services/analytics.service";
import { formatShortDate, formatDate } from "@/lib/utils";
import type { Analytics } from "@/types";

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-xl px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p) => <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { analyticsService.getDashboardStats().then((r) => { setAnalytics(r.data); setLoading(false); }); }, []);

  const statCards = analytics ? [
    { title: "Total Notes", value: analytics.totalNotes, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Words Written", value: analytics.totalWords.toLocaleString(), icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "AI Requests", value: analytics.totalAIRequests, icon: Sparkles, color: "text-violet-500", bg: "bg-violet-500/10" },
    { title: "Public Notes", value: analytics.publicNotesCount, icon: Globe, color: "text-cyan-500", bg: "bg-cyan-500/10" },
  ] : [];

  const activityData = analytics?.dailyActivity.slice(-30).map((d) => ({
    date: formatShortDate(d.date), Notes: d.notesCreated + d.notesEdited, AI: d.aiRequests,
  })) ?? [];
  const heatmapData = analytics?.dailyActivity.slice(-63) ?? [];

  return (
    <AppLayout title="Analytics">
      <div className="p-6 max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><BarChart2 className="w-5 h-5 text-primary" /> AI Analytics Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Track your writing habits and AI usage</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) :
            statCards.map(({ title, value, icon: Icon, color, bg }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card className="hover:shadow-card-hover transition-all hover:-translate-y-0.5">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-medium text-muted-foreground">{title}</p>
                      <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${color}`} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold">{value}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Weekly Writing Activity</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={analytics?.weeklyStats ?? []} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="notes" name="Notes" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="aiUsage" name="AI Requests" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Card className="h-full">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Target className="w-4 h-4 text-primary" /> Productivity Score</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col items-center py-2">
                  <div className="relative w-28 h-28 mb-4">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                      <motion.circle cx="50" cy="50" r="40" fill="none" stroke="#8b5cf6" strokeWidth="10" strokeLinecap="round"
                        initial={{ strokeDasharray: "0 251.2" }}
                        animate={{ strokeDasharray: `${(analytics?.productivityScore ?? 0) * 2.512} 251.2` }}
                        transition={{ duration: 1.5, ease: "easeOut" }} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold gradient-text">{analytics?.productivityScore ?? "--"}</span>
                      <span className="text-[10px] text-muted-foreground">/100</span>
                    </div>
                  </div>
                  <div className="w-full space-y-2">
                    {[["Consistency", 82], ["Volume", 74], ["AI Usage", 68]].map(([label, val]) => (
                      <div key={label as string}>
                        <div className="flex justify-between text-[11px] text-muted-foreground mb-1"><span>{label}</span><span>{val}%</span></div>
                        <Progress value={val as number} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> 30-Day Activity</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={activityData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="notesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} /><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} interval={6} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="Notes" stroke="#8b5cf6" strokeWidth={2} fill="url(#notesGrad)" />
                    <Area type="monotone" dataKey="AI" stroke="#3b82f6" strokeWidth={2} fill="url(#aiGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
            <Card className="h-full">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Top Tags</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={analytics?.topTags ?? []} dataKey="count" nameKey="tag" cx="50%" cy="50%" outerRadius={55} innerRadius={30}>
                      {(analytics?.topTags ?? []).map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-2">
                  {analytics?.topTags.slice(0, 4).map(({ tag, count }, i) => (
                    <div key={tag} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs flex-1 truncate">{tag}</span>
                      <span className="text-[11px] text-muted-foreground">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> Activity Heatmap (Last 63 Days)</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {heatmapData.map((day) => {
                  const total = day.notesCreated + day.notesEdited + day.aiRequests;
                  const opacities = [0.08, 0.25, 0.5, 0.75, 1];
                  const intensity = total === 0 ? 0 : total < 3 ? 1 : total < 7 ? 2 : total < 12 ? 3 : 4;
                  return <div key={day.date} title={`${day.date}: ${total} activities`} className="w-3.5 h-3.5 rounded-sm transition-all hover:scale-125" style={{ backgroundColor: `rgba(139,92,246,${opacities[intensity]})` }} />;
                })}
              </div>
              <div className="flex items-center gap-1.5 mt-3 text-[10px] text-muted-foreground">
                <span>Less</span>
                {[0.08, 0.25, 0.5, 0.75, 1].map((op) => <div key={op} className="w-3 h-3 rounded-sm" style={{ backgroundColor: `rgba(139,92,246,${op})` }} />)}
                <span>More</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Activity Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.recentActivity.map((act) => {
                  const icons: Record<string, string> = { created: "🆕", edited: "✏️", archived: "📦", shared: "🔗", ai_used: "✨", favorited: "⭐" };
                  const colors: Record<string, string> = { created: "bg-emerald-500", edited: "bg-blue-500", archived: "bg-amber-500", shared: "bg-cyan-500", ai_used: "bg-violet-500", favorited: "bg-pink-500" };
                  return (
                    <div key={act.id} className="flex items-start gap-3">
                      <div className={`w-7 h-7 rounded-full ${colors[act.type]} flex items-center justify-center text-sm shrink-0`}>{icons[act.type]}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm"><span className="font-medium">{act.description}</span>{" — "}<span className="text-muted-foreground">{act.noteTitle}</span></p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{formatDate(act.timestamp)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
}
