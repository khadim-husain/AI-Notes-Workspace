"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText, Star, Sparkles, TrendingUp, Plus, ArrowRight,
  Clock, Zap, Target, BarChart2, Edit3
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { useNotesStore } from "@/store/notes.store";
import { useAuthStore } from "@/store/auth.store";
import { analyticsService } from "@/services/analytics.service";
import { formatDate, getNoteCoverColor } from "@/lib/utils";
import type { Analytics } from "@/types";

const STAT_CARDS = (analytics: Analytics) => [
  { title: "Total Notes", value: analytics.totalNotes, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10", change: "+3 this week" },
  { title: "Favorites", value: analytics.favoritesCount, icon: Star, color: "text-amber-500", bg: "bg-amber-500/10", change: "+1 this week" },
  { title: "AI Requests", value: analytics.totalAIRequests, icon: Sparkles, color: "text-violet-500", bg: "bg-violet-500/10", change: "+7 today" },
  { title: "Words Written", value: analytics.totalWords.toLocaleString(), icon: Edit3, color: "text-emerald-500", bg: "bg-emerald-500/10", change: "+480 today" },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { notes, createNote, fetchNotes } = useNotesStore();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
    analyticsService.getDashboardStats().then((r) => { setAnalytics(r.data); setLoading(false); });
  }, []);

  const recentNotes = notes.filter((n) => n.status === "active").slice(0, 5);
  const favoriteNotes = notes.filter((n) => n.isFavorite && n.status === "active").slice(0, 3);

  const handleNewNote = async () => {
    const newNote = await createNote({ title: "Untitled Note", content: "" });
    if (newNote) {
      router.push(`/notes/${newNote.id}`);
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <AppLayout title="Dashboard">
      <div className="p-6 max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{greeting}, {user?.name?.split(" ")[0]} 👋</h1>
            <p className="text-muted-foreground text-sm mt-1">Here&apos;s what&apos;s happening in your workspace today.</p>
          </div>
          <Button onClick={handleNewNote} className="gradient-primary text-white shadow-glow shrink-0 gap-2">
            <Plus className="w-4 h-4" /> New Note
          </Button>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) :
            STAT_CARDS(analytics!).map(({ title, value, icon: Icon, color, bg, change }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card className="hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-medium text-muted-foreground">{title}</p>
                      <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${color}`} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold">{value}</p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">{change}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
        </div>

        {/* Productivity Score + Quick Actions */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Productivity Score */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Target className="w-4 h-4 text-primary" /> Productivity Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-5xl font-bold gradient-text">{analytics?.productivityScore ?? "--"}</span>
                  <span className="text-muted-foreground text-sm mb-1.5">/100</span>
                </div>
                <Progress value={analytics?.productivityScore ?? 0} className="mb-3" />
                <p className="text-xs text-muted-foreground">
                  {(analytics?.productivityScore ?? 0) >= 75 ? "🔥 Excellent pace this week!" : "Keep writing to boost your score"}
                </p>
                <div className="mt-4 space-y-2">
                  {[
                    { label: "Notes created", val: "18 this week", pct: 80 },
                    { label: "AI used", val: "35 requests", pct: 65 },
                    { label: "Words written", val: "7,500", pct: 90 },
                  ].map(({ label, val, pct }) => (
                    <div key={label}>
                      <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                        <span>{label}</span><span>{val}</span>
                      </div>
                      <Progress value={pct} className="h-1" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Notes */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-primary" /> Recent Notes</CardTitle>
                <Link href="/notes" className="text-xs text-primary hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              <CardContent className="space-y-1">
                {recentNotes.map((note) => (
                  <Link key={note.id} href={`/notes/${note.id}`}
                    className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-accent/50 transition-colors group cursor-pointer">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getNoteCoverColor(note.id)} shrink-0 flex items-center justify-center`}>
                      <FileText className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{note.title}</p>
                      <p className="text-[11px] text-muted-foreground">{formatDate(note.updatedAt)} · {note.wordCount} words</p>
                    </div>
                    {note.isFavorite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                  </Link>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Favorites + AI CTA */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Favorites */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm"><Star className="w-4 h-4 text-amber-500" /> Favorites</CardTitle>
                <Link href="/favorites" className="text-xs text-primary hover:underline flex items-center gap-1">See all <ArrowRight className="w-3 h-3" /></Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {favoriteNotes.map((note) => (
                  <Link key={note.id} href={`/notes/${note.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border/60 hover:border-primary/30 hover:bg-accent/30 transition-all group">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${getNoteCoverColor(note.id)} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{note.title}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{note.excerpt}</p>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Showcase */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
            <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-violet-500/5 to-blue-500/5">
              <div className="absolute top-0 right-0 w-48 h-48 bg-violet-500/10 rounded-full blur-2xl" />
              <CardContent className="relative p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">AI Assistant</p>
                    <p className="text-xs text-muted-foreground">Ready to help</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">Open any note and ask me to summarize, extract action items, or improve your writing.</p>
                <div className="space-y-2 mb-5">
                  {["✨ Summarize in 3 bullet points", "✅ Extract action items", "💡 Suggest improvements"].map((p) => (
                    <div key={p} className="text-xs bg-background/60 rounded-lg px-3 py-2 border border-border/60">{p}</div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-violet-500" /> {analytics?.totalAIRequests ?? 134} requests used</span>
                  <Link href="/analytics" className="text-primary hover:underline flex items-center gap-1">
                    View usage <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Activity Feed */}
        {analytics && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm"><BarChart2 className="w-4 h-4 text-primary" /> Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.recentActivity.slice(0, 5).map((act) => {
                    const icons = { created: "🆕", edited: "✏️", archived: "📦", shared: "🔗", ai_used: "✨", favorited: "⭐" };
                    return (
                      <div key={act.id} className="flex items-center gap-3">
                        <span className="text-base shrink-0">{icons[act.type]}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">{act.description}</span>
                            {" "}on{" "}
                            <Link href={`/notes/${act.noteId}`} className="text-primary hover:underline">{act.noteTitle}</Link>
                          </p>
                        </div>
                        <span className="text-[11px] text-muted-foreground shrink-0">{formatDate(act.timestamp)}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
