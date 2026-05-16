"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Grid3X3, List, SlidersHorizontal, Star, Archive,
  Pin, Trash2, Share2, Edit3, MoreHorizontal, Tag, FileText, Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NoteCardSkeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useNotesStore } from "@/store/notes.store";
import { useDebounce } from "@/hooks";
import { formatDate, getNoteCoverColor, cn } from "@/lib/utils";
import type { Note } from "@/types";
import Link from "next/link";

function NoteCard({ note, onToggleFavorite, onTogglePin, onArchive, onDelete }: {
  note: Note;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -2 }}
      className="group rounded-2xl border border-border/60 bg-card hover:border-primary/30 hover:shadow-card-hover transition-all duration-200 overflow-hidden cursor-pointer flex flex-col"
      onClick={() => router.push(`/notes/${note.id}`)}
    >
      {/* Color bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${getNoteCoverColor(note.id)}`} />
      <div className="p-5 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors flex-1">
            {note.title}
          </h3>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            onClick={(e) => e.stopPropagation()}>
            <button onClick={() => onToggleFavorite(note.id)} className="p-1 rounded-md hover:bg-accent transition-colors">
              <Star className={cn("w-3.5 h-3.5", note.isFavorite ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
            </button>
            <button onClick={() => onTogglePin(note.id)} className="p-1 rounded-md hover:bg-accent transition-colors">
              <Pin className={cn("w-3.5 h-3.5", note.isPinned ? "text-primary" : "text-muted-foreground")} />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-1 rounded-md hover:bg-accent transition-colors">
                  <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => router.push(`/notes/${note.id}`)}>
                  <Edit3 className="w-4 h-4" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { onToggleFavorite(note.id); toast.success(note.isFavorite ? "Removed from favorites" : "Added to favorites"); }}>
                  <Star className="w-4 h-4" /> {note.isFavorite ? "Unfavorite" : "Favorite"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { onTogglePin(note.id); toast.success(note.isPinned ? "Unpinned" : "Pinned"); }}>
                  <Pin className="w-4 h-4" /> {note.isPinned ? "Unpin" : "Pin"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { onArchive(note.id); toast.success("Note archived"); }}>
                  <Archive className="w-4 h-4" /> Archive
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive"
                  onClick={() => { onDelete(note.id); toast.success("Note deleted"); }}>
                  <Trash2 className="w-4 h-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-3 flex-1 leading-relaxed">{note.excerpt}</p>

        {/* AI Summary badge */}
        {note.aiSummary && (
          <div className="flex items-center gap-1 mt-2 text-[10px] text-violet-600 dark:text-violet-400">
            <Sparkles className="w-3 h-3" />
            <span className="truncate">AI Summary available</span>
          </div>
        )}

        {/* Tags */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {note.tags.slice(0, 3).map((tag) => (
              <span key={tag.id} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${tag.color}18`, color: tag.color }}>
                {tag.name}
              </span>
            ))}
            {note.tags.length > 3 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                +{note.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
          <span className="text-[11px] text-muted-foreground">{formatDate(note.updatedAt)}</span>
          <div className="flex items-center gap-1.5">
            {note.isPinned && <Pin className="w-3 h-3 text-primary" />}
            {note.visibility === "public" && <Share2 className="w-3 h-3 text-emerald-500" />}
            <span className="text-[10px] text-muted-foreground">{note.wordCount}w</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function NoteListItem({ note, onToggleFavorite, onTogglePin, onArchive, onDelete }: {
  note: Note;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      className="group flex items-center gap-4 px-4 py-3 rounded-xl border border-border/60 bg-card hover:border-primary/30 hover:bg-accent/20 transition-all duration-150 cursor-pointer"
      onClick={() => router.push(`/notes/${note.id}`)}
    >
      <div className={`w-2 h-8 rounded-full bg-gradient-to-b ${getNoteCoverColor(note.id)} shrink-0`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">{note.title}</h3>
          {note.isPinned && <Pin className="w-3 h-3 text-primary shrink-0" />}
          {note.isFavorite && <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />}
        </div>
        <p className="text-[11px] text-muted-foreground truncate">{note.excerpt}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {note.tags.slice(0, 2).map((tag) => (
          <span key={tag.id} className="text-[10px] px-2 py-0.5 rounded-full hidden sm:block"
            style={{ backgroundColor: `${tag.color}18`, color: tag.color }}>{tag.name}</span>
        ))}
        <span className="text-[11px] text-muted-foreground hidden md:block">{formatDate(note.updatedAt)}</span>
        <span className="text-[10px] text-muted-foreground hidden lg:block">{note.wordCount}w</span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1.5 rounded-lg hover:bg-accent transition-colors">
                <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => router.push(`/notes/${note.id}`)}><Edit3 className="w-4 h-4" /> Edit</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { onToggleFavorite(note.id); }}><Star className="w-4 h-4" /> {note.isFavorite ? "Unfavorite" : "Favorite"}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { onTogglePin(note.id); }}><Pin className="w-4 h-4" /> {note.isPinned ? "Unpin" : "Pin"}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => { onArchive(note.id); toast.success("Archived"); }}><Archive className="w-4 h-4" /> Archive</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => { onDelete(note.id); toast.success("Deleted"); }}><Trash2 className="w-4 h-4" /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.div>
  );
}

export default function NotesPage() {
  const { 
    view, setView, setFilter, filter, toggleFavorite, togglePin, 
    archiveNote, deleteNote, getFilteredNotes, fetchNotes, fetchTags, isLoading, tags, createNote 
  } = useNotesStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTag = searchParams.get("tag");

  useEffect(() => {
    if (urlTag) setFilter({ tags: [urlTag] });
  }, [urlTag, setFilter]);

  useEffect(() => {
    fetchNotes();
    fetchTags();
  }, [filter.search, filter.tags, fetchNotes, fetchTags]);

  const notes = getFilteredNotes();

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const unpinnedNotes = notes.filter((n) => !n.isPinned);

  const handleNewNote = async () => {
    const newNote = await createNote({ title: "Untitled Note", content: "" });
    if (newNote) {
      router.push(`/notes/${newNote.id}`);
    } else {
      toast.error("Failed to create note");
    }
  };

  const cardProps = { onToggleFavorite: toggleFavorite, onTogglePin: togglePin, onArchive: archiveNote, onDelete: deleteNote };

  return (
    <AppLayout title="Notes">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold">All Notes</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{notes.length} notes</p>
          </div>
          <Button onClick={handleNewNote} className="gradient-primary text-white gap-2 shadow-glow">
            <Plus className="w-4 h-4" /> New Note
          </Button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="flex-1 min-w-[200px]">
            <Input value={filter.search || ""} onChange={(e) => setFilter({ search: e.target.value })}
              leftIcon={<Search className="w-4 h-4" />} placeholder="Search notes..." className="h-8 text-xs" />
          </div>
          <div className="flex items-center gap-2">
            <select value={filter.sortBy || "updatedAt"} onChange={(e) => setFilter({ sortBy: e.target.value as any })}
              className="h-8 text-xs rounded-lg border border-input bg-background px-2 focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="updatedAt">Last edited</option>
              <option value="createdAt">Date created</option>
              <option value="title">Title</option>
            </select>
            <div className="flex items-center rounded-lg border border-border overflow-hidden">
              <button onClick={() => setView("grid")} className={cn("p-2 transition-colors", view === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>
                <Grid3X3 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setView("list")} className={cn("p-2 transition-colors", view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tag filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button onClick={() => setFilter({ tags: [] })}
            className={cn("text-xs px-3 py-1.5 rounded-full border transition-colors font-medium",
              !filter.tags || filter.tags.length === 0 ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/40")}>
            All
          </button>
          {tags.map((tag) => {
            const isSelected = filter.tags?.includes(tag.name);
            return (
              <button key={tag.id} onClick={() => setFilter({ tags: isSelected ? [] : [tag.name] })}
                className={cn("text-xs px-3 py-1.5 rounded-full border transition-colors font-medium",
                  isSelected ? "border-transparent text-white" : "border-border hover:border-primary/40")}
                style={isSelected ? { backgroundColor: tag.color, borderColor: tag.color } : {}}>
                <span style={!isSelected ? { color: tag.color } : {}}>#{tag.name}</span>
              </button>
            );
          })}
        </div>

        {/* Notes */}
        {isLoading ? (
          <div className={cn("grid gap-4", view === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1")}>
            {Array.from({ length: 6 }).map((_, i) => <NoteCardSkeleton key={i} />)}
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <h3 className="font-semibold mb-1">No notes found</h3>
            <p className="text-sm text-muted-foreground mb-6">{filter.search ? `No results for "${filter.search}"` : "Create your first note to get started"}</p>
            <Button onClick={handleNewNote} className="gradient-primary text-white gap-2"><Plus className="w-4 h-4" /> New Note</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {pinnedNotes.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Pin className="w-3 h-3" /> Pinned
                </p>
                <AnimatePresence>
                  {view === "grid" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {pinnedNotes.map((n) => <NoteCard key={n.id} note={n} {...cardProps} />)}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pinnedNotes.map((n) => <NoteListItem key={n.id} note={n} {...cardProps} />)}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            )}
            {unpinnedNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-3">All Notes</p>}
                <AnimatePresence>
                  {view === "grid" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {unpinnedNotes.map((n) => <NoteCard key={n.id} note={n} {...cardProps} />)}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {unpinnedNotes.map((n) => <NoteListItem key={n.id} note={n} {...cardProps} />)}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
