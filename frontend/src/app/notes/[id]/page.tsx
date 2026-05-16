"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Save, Star, Pin, Share2, Archive, Trash2,
  Sparkles, Eye, Edit3, Clock, Hash, Globe, Lock, Check,
  Bold, Italic, Underline, List, Link2, Code, Type, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNotesStore } from "@/store/notes.store";
import { useAIStore } from "@/store/ai.store";
import { aiService } from "@/services/ai.service";
import { notesService } from "@/services/notes.service";
import { formatDate, formatDateFull, getWordCount, getReadTime, getExcerpt, generateId } from "@/lib/utils";
import { AIPanel } from "@/components/ai/AIPanel";
import type { Note } from "@/types";

const TOOLBAR_ACTIONS = [
  { icon: Bold, label: "Bold", action: "**", wrap: true },
  { icon: Italic, label: "Italic", action: "_", wrap: true },
  { icon: Type, label: "Heading", action: "# ", wrap: false },
  { icon: List, label: "List", action: "- ", wrap: false },
  { icon: Code, label: "Code", action: "`", wrap: true },
  { icon: Link2, label: "Link", action: "[text](url)", wrap: false },
];

function AutoSaveIndicator({ isSaving, lastSaved }: { isSaving: boolean; lastSaved: Date | null }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {isSaving ? (
        <>
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>Saving…</span>
        </>
      ) : lastSaved ? (
        <>
          <Check className="w-3 h-3 text-emerald-500" />
          <span>Saved {formatDate(lastSaved)}</span>
        </>
      ) : (
        <span>Draft</span>
      )}
    </div>
  );
}

export default function NoteEditorPage() {
  const params = useParams();
  const router = useRouter();
  const noteId = params.id as string;
  const { notes, updateNote, toggleFavorite, togglePin, archiveNote, deleteNote, fetchNotes } = useNotesStore();
  const { isChatOpen, setChatOpen } = useAIStore();
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showMeta, setShowMeta] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (notes.length === 0) {
      fetchNotes();
    }
  }, []);

  useEffect(() => {
    const found = notes.find((n) => n.id === noteId);
    if (found) { setNote(found); setTitle(found.title); setContent(found.content); }
  }, [noteId, notes]);

  const save = useCallback(async (t: string, c: string) => {
    setIsSaving(true);
    try {
      const wc = getWordCount(c);
      updateNote(noteId, { title: t, content: c, wordCount: wc, readTime: getReadTime(wc), excerpt: getExcerpt(c) });
      setLastSaved(new Date());
    } finally {
      setIsSaving(false);
    }
  }, [noteId, updateNote]);

  // Auto-save
  useEffect(() => {
    if (!note) return;
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => save(title, content), 2500);
    return () => clearTimeout(autoSaveTimer.current);
  }, [title, content, note, save]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") { e.preventDefault(); save(title, content); toast.success("Note saved"); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [title, content, save]);

  const handleShare = async () => {
    try {
      const res = await notesService.shareNote(noteId);
      const url = `${window.location.origin}${res.data.shareUrl}`;
      await navigator.clipboard.writeText(url);
      updateNote(noteId, { visibility: "public", shareId: res.data.shareId, shareUrl: res.data.shareUrl });
      toast.success("Share link copied to clipboard!");
    } catch { toast.error("Failed to share note"); }
  };

  const handleDelete = () => {
    deleteNote(noteId);
    toast.success("Note deleted");
    router.push("/notes");
  };

  const insertFormat = (action: string, wrap: boolean) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = content.slice(start, end);
    const newContent = wrap
      ? content.slice(0, start) + action + selected + action + content.slice(end)
      : content.slice(0, start) + action + content.slice(start);
    setContent(newContent);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + action.length, end + action.length);
    }, 0);
  };

  const renderMarkdown = (text: string) => {
    return text
      .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold mt-5 mb-2">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-6 mb-3">$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/_(.+?)_/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
      .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-2">$1</blockquote>')
      .replace(/\n\n/g, '</p><p class="mb-3">')
      .replace(/\n/g, '<br />');
  };

  if (!note) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    </AppLayout>
  );

  const wordCount = getWordCount(content);

  return (
    <AppLayout>
      <div className="flex h-full">
        {/* Main editor area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor toolbar */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-background/80 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={() => router.push("/notes")}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <AutoSaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
            </div>

            {/* Format toolbar */}
            <div className="hidden md:flex items-center gap-0.5 bg-muted/50 rounded-lg p-1">
              {TOOLBAR_ACTIONS.map(({ icon: Icon, label, action, wrap }) => (
                <button key={label} title={label} onClick={() => insertFormat(action, wrap)}
                  className="p-1.5 rounded-md hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-foreground">
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button onClick={() => setIsPreview(!isPreview)}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-2.5 py-1.5 rounded-lg hover:bg-accent transition-colors">
                {isPreview ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {isPreview ? "Edit" : "Preview"}
              </button>
              <Button variant="ghost" size="icon-sm" onClick={() => { toggleFavorite(noteId); toast.success(note.isFavorite ? "Removed from favorites" : "Added to favorites"); }}>
                <Star className={note.isFavorite ? "w-4 h-4 fill-amber-400 text-amber-400" : "w-4 h-4"} />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => { togglePin(noteId); toast.success(note.isPinned ? "Unpinned" : "Pinned"); }}>
                <Pin className={note.isPinned ? "w-4 h-4 text-primary" : "w-4 h-4"} />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={handleShare} title="Share">
                <Share2 className="w-4 h-4" />
              </Button>
              <Button onClick={() => setChatOpen(!isChatOpen)} size="sm"
                className="gradient-primary text-white gap-1.5 text-xs h-7 px-3 shadow-glow">
                <Sparkles className="w-3.5 h-3.5" /> AI
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => { archiveNote(noteId); toast.success("Archived"); router.push("/notes"); }} title="Archive">
                <Archive className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={handleDelete} className="text-destructive hover:text-destructive" title="Delete">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Editor content */}
          <div className="flex-1 overflow-auto">
            <div className="max-w-3xl mx-auto px-6 py-8">
              {/* Title */}
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title…"
                className="w-full text-3xl font-bold bg-transparent outline-none placeholder:text-muted-foreground/30 mb-4 resize-none"
              />

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 mb-6 pb-4 border-b border-border/50 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatDateFull(note.updatedAt)}</span>
                <span>{wordCount} words · {getReadTime(wordCount)} min read</span>
                <span className="flex items-center gap-1">
                  {note.visibility === "public" ? <><Globe className="w-3.5 h-3.5 text-emerald-500" /><span className="text-emerald-600 dark:text-emerald-400">Public</span></> : <><Lock className="w-3.5 h-3.5" /> Private</>}
                </span>
                {note.tags.map((tag) => (
                  <span key={tag.id} className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${tag.color}18`, color: tag.color }}>
                    <Hash className="w-3 h-3" />{tag.name}
                  </span>
                ))}
              </div>

              {/* Content */}
              {isPreview ? (
                <div
                  className="prose-editor min-h-[400px]"
                  dangerouslySetInnerHTML={{ __html: `<p class="mb-3">${renderMarkdown(content)}</p>` }}
                />
              ) : (
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing… (Supports Markdown)"
                  className="w-full min-h-[500px] bg-transparent outline-none resize-none text-sm leading-relaxed placeholder:text-muted-foreground/30 prose-editor"
                />
              )}
            </div>
          </div>
        </div>

        {/* AI Panel */}
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-border overflow-hidden shrink-0"
            >
              <AIPanel note={note} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
