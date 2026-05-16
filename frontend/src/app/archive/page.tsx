"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Archive, RotateCcw, Trash2, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { useNotesStore } from "@/store/notes.store";
import { formatDate } from "@/lib/utils";

export default function ArchivePage() {
  const { notes, restoreNote, deleteNote, fetchNotes, setFilter, filter } = useNotesStore();
  const router = useRouter();

  useEffect(() => {
    setFilter({ status: "archived" });
    return () => setFilter({ status: undefined });
  }, [setFilter]);

  useEffect(() => {
    fetchNotes({ isArchived: true });
  }, [fetchNotes, filter.search, filter.tags]);

  const archived = notes.filter((n) => n.status === "archived" || n.isArchived);

  return (
    <AppLayout title="Archive">
      <div className="p-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-xl font-bold flex items-center gap-2"><Archive className="w-5 h-5 text-muted-foreground" /> Archive</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{archived.length} archived notes</p>
        </motion.div>

        {archived.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Archive className="w-14 h-14 text-muted-foreground/20 mb-4" />
            <h3 className="font-semibold mb-2">Archive is empty</h3>
            <p className="text-sm text-muted-foreground">Archived notes will appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {archived.map((note, i) => (
              <motion.div key={note.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                className="flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-card/50 hover:bg-card transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => router.push(`/notes/${note.id}`)}>
                  <p className="text-sm font-medium truncate text-muted-foreground group-hover:text-foreground transition-colors">{note.title}</p>
                  <p className="text-[11px] text-muted-foreground/60">Archived · {formatDate(note.updatedAt)} · {note.wordCount} words</p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5"
                    onClick={() => { restoreNote(note.id); toast.success("Note restored"); }}>
                    <RotateCcw className="w-3 h-3" /> Restore
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5 text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10"
                    onClick={() => { deleteNote(note.id); toast.success("Note permanently deleted"); }}>
                    <Trash2 className="w-3 h-3" /> Delete
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
