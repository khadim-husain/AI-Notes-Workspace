"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Star, Archive, Settings, BarChart2, Home,
  ChevronLeft, ChevronRight, Plus, Hash, Sparkles, LogOut,
  User as UserIcon, Folder
} from "lucide-react";
import { useUIStore } from "@/store/ui.store";
import { useAuthStore } from "@/store/auth.store";
import { useNotesStore } from "@/store/notes.store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { cn, getInitials } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "All Notes", href: "/notes", icon: FileText },
  { label: "Favorites", href: "/favorites", icon: Star },
  { label: "Archive", href: "/archive", icon: Archive },
  { label: "Analytics", href: "/analytics", icon: BarChart2 },
];

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { user, logout } = useAuthStore();
  const { notes, createNote, tags } = useNotesStore();
  const pathname = usePathname();
  const router = useRouter();

  const pinnedNotes = notes.filter((n) => n.isPinned && n.status === "active").slice(0, 5);

  const handleNewNote = async () => {
    const newNote = await createNote({ title: "Untitled Note", content: "" });
    if (newNote) {
      router.push(`/notes/${newNote.id}`);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 240 : 64 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="relative flex flex-col h-full bg-sidebar border-r border-sidebar-border overflow-hidden shrink-0"
      >
        {/* Logo */}
        <div className={cn("flex items-center h-14 px-3 shrink-0", sidebarOpen ? "gap-2.5" : "justify-center")}>
          <div className="flex items-center justify-center w-8 h-8 rounded-xl gradient-primary shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <span className="text-sm font-bold gradient-text whitespace-nowrap">Peblo AI</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* New Note Button */}
        <div className={cn("px-3 mb-2 shrink-0", !sidebarOpen && "flex justify-center")}>
          {sidebarOpen ? (
            <Button onClick={handleNewNote} className="w-full h-8 text-xs gap-1.5" size="sm">
              <Plus className="w-3.5 h-3.5" /> New Note
            </Button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button onClick={handleNewNote} size="icon-sm" className="w-8 h-8">
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">New Note</TooltipContent>
            </Tooltip>
          )}
        </div>

        <ScrollArea className="flex-1">
          <div className="px-2 space-y-0.5">
            {/* Main Nav */}
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              const item = (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "sidebar-item",
                    sidebarOpen ? "" : "justify-center px-2",
                    active ? "sidebar-item-active" : "sidebar-item-inactive"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="whitespace-nowrap overflow-hidden"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
              return sidebarOpen ? item : (
                <Tooltip key={href}>
                  <TooltipTrigger asChild>{item}</TooltipTrigger>
                  <TooltipContent side="right">{label}</TooltipContent>
                </Tooltip>
              );
            })}

            {/* Pinned Notes */}
            {sidebarOpen && pinnedNotes.length > 0 && (
              <div className="pt-4">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  Pinned
                </p>
                {pinnedNotes.map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className={cn(
                      "sidebar-item",
                      pathname === `/notes/${note.id}` ? "sidebar-item-active" : "sidebar-item-inactive"
                    )}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate text-xs">{note.title}</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Tags */}
            {sidebarOpen && (
              <div className="pt-4">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  Tags
                </p>
                {tags.slice(0, 6).map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/notes?tag=${tag.name}`}
                    className="sidebar-item sidebar-item-inactive"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="truncate text-xs">{tag.name}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground/60">{tag.count}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Bottom: User + Settings */}
        <div className={cn("px-2 pb-3 pt-2 border-t border-sidebar-border space-y-0.5 shrink-0")}>
          <Link
            href="/settings"
            className={cn(
              "sidebar-item",
              sidebarOpen ? "" : "justify-center px-2",
              pathname === "/settings" ? "sidebar-item-active" : "sidebar-item-inactive"
            )}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>Settings</span>}
          </Link>

          {sidebarOpen ? (
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer group">
              <Avatar className="w-7 h-7 shrink-0">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="text-xs">{getInitials(user?.name || "U")}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{user?.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{user?.plan} plan</p>
              </div>
              <button onClick={handleLogout} className="opacity-0 group-hover:opacity-100 transition-opacity">
                <LogOut className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/profile" className="flex justify-center py-2">
                  <Avatar className="w-7 h-7">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="text-xs">{getInitials(user?.name || "U")}</AvatarFallback>
                  </Avatar>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">{user?.name}</TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Toggle Button */}
        <button
          onClick={toggleSidebar}
          className="absolute top-4 -right-3 z-10 flex items-center justify-center w-6 h-6 rounded-full border border-border bg-background shadow-sm hover:bg-accent transition-colors"
        >
          {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
      </motion.aside>
    </TooltipProvider>
  );
}
