"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Note, Tag, NotesFilter, NoteView } from "@/types";
import { notesService } from "@/services/notes.service";

interface NotesStore {
  notes: Note[];
  tags: Tag[];
  filter: NotesFilter;
  view: NoteView;
  activeNoteId: string | null;
  isLoading: boolean;
  isSaving: boolean;
  lastSaved: Date | null;

  setNotes: (notes: Note[]) => void;
  fetchNotes: (query?: { search?: string; tag?: string; status?: string; isArchived?: boolean }) => Promise<void>;
  fetchTags: () => Promise<void>;
  addNote: (note: Note) => void;
  createNote: (input: { title: string; content?: string; tags?: string[]; isFavorite?: boolean }) => Promise<Note | null>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  setFilter: (filter: Partial<NotesFilter>) => void;
  clearFilter: () => void;
  setView: (view: NoteView) => void;
  setActiveNote: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  setLastSaved: (date: Date) => void;
  toggleFavorite: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  archiveNote: (id: string) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  getFilteredNotes: () => Note[];
}

export const useNotesStore = create<NotesStore>()(
  persist(
    (set, get) => ({
      notes: [],
      tags: [],
      filter: {},
      view: "grid",
      activeNoteId: null,
      isLoading: false,
      isSaving: false,
      lastSaved: null,

      setNotes: (notes) => set({ notes }),

      fetchNotes: async (query?: { search?: string; tag?: string; status?: string; isArchived?: boolean }) => {
        set({ isLoading: true });
        try {
          const { filter } = get();
          const apiQuery = {
            search: query?.search ?? filter.search,
            tag: query?.tag ?? (filter.tags && filter.tags[0]),
            isArchived: query?.isArchived ?? (filter.status === "archived"),
            isFavorited: (query?.status === "favorite" || filter.isFavorite) ? true : undefined,
          };
          
          const res = await notesService.getNotes(1, 100, apiQuery); 
          set({ notes: res.data });
        } catch (error) {
          console.error("Failed to fetch notes:", error);
        } finally {
          set({ isLoading: false });
        }
      },

      fetchTags: async () => {
        try {
          const res = await notesService.getTags();
          set({ tags: res.data });
        } catch (error) {
          console.error("Failed to fetch tags:", error);
        }
      },

      addNote: (note) =>
        set((state) => ({ notes: [note, ...state.notes] })),

      createNote: async (input) => {
        set({ isSaving: true });
        try {
          const res = await notesService.createNote(input);
          const newNote = res.data;
          
          set((state) => ({ notes: [newNote, ...state.notes] }));
          return newNote;
        } catch (error) {
          console.error("Failed to create note:", error);
          return null;
        } finally {
          set({ isSaving: false });
        }
      },

      updateNote: async (id, updates) => {
        try {
          // Optimistic update
          set((state) => ({
            notes: state.notes.map((n) =>
              n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
            ),
          }));
          
          await notesService.updateNote(id, updates);
        } catch (error) {
          console.error("Failed to update note:", error);
          // Revert or handle error
        }
      },

      deleteNote: async (id) => {
        try {
          set((state) => ({
            notes: state.notes.filter((n) => n.id !== id),
          }));
          await notesService.deleteNote(id);
        } catch (error) {
          console.error("Failed to delete note:", error);
        }
      },

      setFilter: (filter) =>
        set((state) => ({ filter: { ...state.filter, ...filter } })),

      clearFilter: () => set({ filter: {} }),

      setView: (view) => set({ view }),

      setActiveNote: (activeNoteId) => set({ activeNoteId }),

      setLoading: (isLoading) => set({ isLoading }),

      setSaving: (isSaving) => set({ isSaving }),

      setLastSaved: (lastSaved) => set({ lastSaved }),

      toggleFavorite: async (id) => {
        const note = get().notes.find(n => n.id === id);
        if (!note) return;
        const newValue = !note.isFavorite;
        
        // Optimistic
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, isFavorite: newValue } : n
          ),
        }));

        try {
          await notesService.updateNote(id, { isFavorite: newValue });
        } catch (error) {
          console.error("Failed to toggle favorite:", error);
          // Revert
          set((state) => ({
            notes: state.notes.map((n) =>
              n.id === id ? { ...n, isFavorite: !newValue } : n
            ),
          }));
        }
      },

      togglePin: async (id) => {
        const note = get().notes.find(n => n.id === id);
        if (!note) return;
        const newValue = !note.isPinned;

        // Optimistic
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, isPinned: newValue } : n
          ),
        }));

        try {
          await notesService.updateNote(id, { isPinned: newValue });
        } catch (error) {
          console.error("Failed to toggle pin:", error);
          set((state) => ({
            notes: state.notes.map((n) =>
              n.id === id ? { ...n, isPinned: !newValue } : n
            ),
          }));
        }
      },

      archiveNote: async (id) => {
        // Optimistic
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, status: "archived" } : n
          ),
        }));

        try {
          await notesService.updateNote(id, { status: "archived" });
        } catch (error) {
          console.error("Failed to archive note:", error);
        }
      },

      restoreNote: async (id) => {
        // Optimistic
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, status: "active" } : n
          ),
        }));

        try {
          await notesService.updateNote(id, { status: "active" });
        } catch (error) {
          console.error("Failed to restore note:", error);
        }
      },

      getFilteredNotes: () => {
        const { notes, filter } = get();
        let filtered = [...notes];

        if (filter.status) {
          filtered = filtered.filter((n) => n.status === filter.status);
        } else if (!filter.status) {
          filtered = filtered.filter((n) => n.status !== "archived");
        }

        if (filter.isFavorite) {
          filtered = filtered.filter((n) => n.isFavorite);
        }

        if (filter.search) {
          const q = filter.search.toLowerCase();
          filtered = filtered.filter(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              n.content.toLowerCase().includes(q) ||
              n.tags.some((t) => t.name.toLowerCase().includes(q))
          );
        }

        if (filter.tags && filter.tags.length > 0) {
          filtered = filtered.filter((n) =>
            filter.tags!.some((tag) => n.tags.some((t) => t.name === tag))
          );
        }

        const sortBy = filter.sortBy || "updatedAt";
        const sortOrder = filter.sortOrder || "desc";
        filtered.sort((a, b) => {
          const valA = a[sortBy as keyof Note] as string;
          const valB = b[sortBy as keyof Note] as string;
          const cmp = valA < valB ? -1 : valA > valB ? 1 : 0;
          return sortOrder === "asc" ? cmp : -cmp;
        });

        // Pinned first
        filtered.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

        return filtered;
      },
    }),
    {
      name: "peblo-notes",
      partialize: (state) => ({
        notes: state.notes,
        view: state.view,
      }),
    }
  )
);
