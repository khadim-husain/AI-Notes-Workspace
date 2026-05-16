"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, Globe, Clock, Hash, Copy, Check, AlertCircle } from "lucide-react";
import { notesService } from "@/services/notes.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateFull, getWordCount, getReadTime } from "@/lib/utils";
import type { Note } from "@/types";
import Link from "next/link";

export default function SharedNotePage() {
  const { shareId } = useParams();
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    notesService.getSharedNote(shareId as string)
      .then((r) => { setNote(r.data); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [shareId]);

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-muted-foreground">
        <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <span className="text-sm">Loading note…</span>
      </div>
    </div>
  );

  if (error || !note) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-center px-6">
      <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
      <h1 className="text-xl font-bold mb-2">Note not found</h1>
      <p className="text-sm text-muted-foreground mb-6">This note doesn&apos;t exist or is no longer public.</p>
      <Link href="/"><Button variant="outline">Go home</Button></Link>
    </div>
  );

  const wc = getWordCount(note.content);
  const renderMarkdown = (text: string) => text
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-5 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-semibold mt-6 mb-3">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold mt-6 mb-4">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc mb-1">$1</li>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-3">$1</blockquote>')
    .replace(/\n\n/g, '</p><p class="mb-4">')
    .replace(/\n/g, '<br />');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 h-14 bg-background/80 backdrop-blur-xl border-b border-border/60">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold gradient-text">Peblo AI</span>
        </Link>
        <div className="flex items-center gap-3">
          <Badge variant="success" className="gap-1.5"><Globe className="w-3 h-3" />Public</Badge>
          <Button size="sm" variant="outline" onClick={handleCopyLink} className="gap-2 h-8 text-xs">
            {copied ? <><Check className="w-3.5 h-3.5 text-emerald-500" />Copied!</> : <><Copy className="w-3.5 h-3.5" />Copy link</>}
          </Button>
          <Link href="/signup"><Button size="sm" className="gradient-primary text-white h-8 text-xs">Try Peblo AI</Button></Link>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          {/* Tags */}
          {note.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {note.tags.map((tag) => (
                <span key={tag.id} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{ backgroundColor: `${tag.color}18`, color: tag.color }}>
                  <Hash className="w-3 h-3" />{tag.name}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-4xl font-bold leading-tight mb-4">{note.title}</h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8 pb-6 border-b border-border">
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{formatDateFull(note.updatedAt)}</span>
            <span>{wc.toLocaleString()} words</span>
            <span>{getReadTime(wc)} min read</span>
          </div>

          {/* AI Summary */}
          {note.aiSummary && (
            <div className="mb-8 p-4 rounded-2xl border border-violet-500/20 bg-violet-500/5">
              <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5" /> AI Summary
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">{note.aiSummary}</p>
            </div>
          )}

          {/* Content */}
          <div className="prose-editor text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: `<p class="mb-4">${renderMarkdown(note.content)}</p>` }} />

          {/* Action Items */}
          {note.aiActionItems && note.aiActionItems.length > 0 && (
            <div className="mt-10 p-5 rounded-2xl border border-border bg-muted/30">
              <p className="text-sm font-semibold mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" />AI-Extracted Action Items</p>
              <ul className="space-y-2">
                {note.aiActionItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <div className="w-5 h-5 rounded border-2 border-primary/40 flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-sm bg-primary/40" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mt-16 text-center border-t border-border pt-10">
          <p className="text-sm text-muted-foreground mb-4">Created with Peblo AI — The AI-powered notes workspace</p>
          <Link href="/signup">
            <Button className="gradient-primary text-white shadow-glow gap-2">
              <Sparkles className="w-4 h-4" /> Start taking smarter notes
            </Button>
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
