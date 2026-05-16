"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Star, FileText, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { useNotesStore } from "@/store/notes.store";
import { formatDate, getNoteCoverColor } from "@/lib/utils";

export default function FavoritesPage() {
  const { notes, toggleFavorite, createNote, getFilteredNotes, setFilter, fetchNotes, filter } = useNotesStore();
  const router = useRouter();

  useEffect(() => {
    setFilter({ isFavorite: true });
    return () => setFilter({ isFavorite: false });
  }, [setFilter]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes, filter.search, filter.tags]);

  const favorites = getFilteredNotes();

  const handleNewNote = async () => {
    const newNote = await createNote({ title: "Untitled Note", content: "", isFavorite: true });
    if (newNote) {
      router.push(`/notes/${newNote.id}`);
    }
  };

  return (
    <AppLayout title="Favorites">
      <div className="p-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2"><Star className="w-5 h-5 text-amber-400 fill-amber-400" /> Favorites</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{favorites.length} starred notes</p>
          </div>
          <Button onClick={handleNewNote} className="gradient-primary text-white gap-2 shadow-glow"><Plus className="w-4 h-4" /> New Note</Button>
        </motion.div>

        {favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Star className="w-14 h-14 text-muted-foreground/20 mb-4" />
            <h3 className="font-semibold mb-2">No favorites yet</h3>
            <p className="text-sm text-muted-foreground mb-6">Star any note to find it quickly here</p>
            <Link href="/notes"><Button variant="outline">Browse Notes</Button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((note, i) => (
              <motion.div key={note.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                whileHover={{ y: -2 }} onClick={() => router.push(`/notes/${note.id}`)}
                className="group rounded-2xl border border-border/60 bg-card hover:border-amber-400/40 hover:shadow-card-hover transition-all duration-200 overflow-hidden cursor-pointer">
                <div className={`h-1.5 w-full bg-gradient-to-r ${getNoteCoverColor(note.id)}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors">{note.title}</h3>
                    <button onClick={(e) => { e.stopPropagation(); toggleFavorite(note.id); }}
                      className="shrink-0 p-1 rounded-md hover:bg-accent transition-colors">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{note.excerpt}</p>
                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {note.tags.slice(0, 3).map((tag) => (
                        <span key={tag.id} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: `${tag.color}18`, color: tag.color }}>{tag.name}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                    <span className="text-[11px] text-muted-foreground">{formatDate(note.updatedAt)}</span>
                    <span className="text-[10px] text-muted-foreground">{note.wordCount}w</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
