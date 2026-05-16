"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, FileText, Plus, Star, Archive, Settings, BarChart2,
  Home, LogOut, Moon, Sun, Zap, Hash, ArrowRight, Command
} from "lucide-react";
import { useUIStore } from "@/store/ui.store";
import { useNotesStore } from "@/store/notes.store";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  action: () => void;
  group: string;
  shortcut?: string;
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { notes, createNote } = useNotesStore();
  const { logout } = useAuthStore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleClose = useCallback(() => {
    setCommandPaletteOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, [setCommandPaletteOpen]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [commandPaletteOpen, setCommandPaletteOpen, handleClose]);

  const navigate = (path: string) => { router.push(path); handleClose(); };

  const staticCommands: CommandItem[] = [
    { id: "home", label: "Go to Dashboard", icon: <Home className="w-4 h-4" />, action: () => navigate("/dashboard"), group: "Navigation", shortcut: "G H" },
    { id: "notes", label: "Go to Notes", icon: <FileText className="w-4 h-4" />, action: () => navigate("/notes"), group: "Navigation", shortcut: "G N" },
    { id: "favorites", label: "View Favorites", icon: <Star className="w-4 h-4" />, action: () => navigate("/favorites"), group: "Navigation" },
    { id: "archive", label: "View Archive", icon: <Archive className="w-4 h-4" />, action: () => navigate("/archive"), group: "Navigation" },
    { id: "analytics", label: "AI Analytics", icon: <BarChart2 className="w-4 h-4" />, action: () => navigate("/analytics"), group: "Navigation" },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" />, action: () => navigate("/settings"), group: "Navigation", shortcut: "G S" },
    {
      id: "new-note", label: "Create New Note", icon: <Plus className="w-4 h-4" />, group: "Actions", shortcut: "⌘N",
      action: async () => {
        const newNote = await createNote({ title: "Untitled Note", content: "" });
        if (newNote) {
          navigate(`/notes/${newNote.id}`);
        }
      }
    },
    {
      id: "toggle-theme", label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
      icon: theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      group: "Actions", action: () => { setTheme(theme === "dark" ? "light" : "dark"); handleClose(); }
    },
    {
      id: "logout", label: "Sign Out", icon: <LogOut className="w-4 h-4" />, group: "Account",
      action: () => { logout(); router.push("/login"); handleClose(); }
    },
  ];

  const noteCommands: CommandItem[] = notes
    .filter((n) => n.status === "active")
    .slice(0, 5)
    .map((note) => ({
      id: `note-${note.id}`,
      label: note.title,
      description: note.excerpt,
      icon: <Hash className="w-4 h-4" />,
      action: () => navigate(`/notes/${note.id}`),
      group: "Recent Notes",
    }));

  const allCommands = [...noteCommands, ...staticCommands];

  const filtered = query
    ? allCommands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.description?.toLowerCase().includes(query.toLowerCase())
      )
    : allCommands;

  const groups = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const flatFiltered = Object.values(groups).flat();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!commandPaletteOpen) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, flatFiltered.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && flatFiltered[selectedIndex]) {
        flatFiltered[selectedIndex].action();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [commandPaletteOpen, flatFiltered, selectedIndex]);

  useEffect(() => setSelectedIndex(0), [query]);

  let globalIndex = 0;

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />
          <div className="absolute inset-0 flex items-start justify-center pt-[15vh]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="relative w-full max-w-xl mx-4 rounded-2xl border border-border/80 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden"
            >
              {/* Search Input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search notes, actions, navigation..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
                />
                <kbd className="flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-xs text-muted-foreground">
                  <span>ESC</span>
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-[380px] overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <div className="py-12 text-center">
                    <Zap className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No results for &quot;{query}&quot;</p>
                  </div>
                ) : (
                  Object.entries(groups).map(([group, items]) => (
                    <div key={group}>
                      <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                        {group}
                      </div>
                      {items.map((item) => {
                        const idx = globalIndex++;
                        return (
                          <button
                            key={item.id}
                            onClick={item.action}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
                              selectedIndex === idx ? "bg-accent" : "hover:bg-accent/50"
                            )}
                          >
                            <span className={cn(
                              "flex-shrink-0 text-muted-foreground",
                              selectedIndex === idx && "text-primary"
                            )}>
                              {item.icon}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{item.label}</p>
                              {item.description && (
                                <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                              )}
                            </div>
                            {item.shortcut && (
                              <kbd className="text-[10px] text-muted-foreground/60 font-mono">{item.shortcut}</kbd>
                            )}
                            {selectedIndex === idx && (
                              <ArrowRight className="w-3.5 h-3.5 text-primary shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center gap-4 px-4 py-2.5 border-t border-border bg-muted/30 text-[11px] text-muted-foreground/60">
                <span className="flex items-center gap-1"><Command className="w-3 h-3" />K to open</span>
                <span className="flex items-center gap-1">↑↓ navigate</span>
                <span className="flex items-center gap-1">↵ select</span>
                <span className="flex items-center gap-1">ESC close</span>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
