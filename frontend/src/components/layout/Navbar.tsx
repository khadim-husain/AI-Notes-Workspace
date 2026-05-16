"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search, Bell, Moon, Sun, Command, Menu, X,
  Settings, User as UserIcon, LogOut, Sparkles, Crown
} from "lucide-react";
import { useTheme } from "next-themes";
import { useUIStore } from "@/store/ui.store";
import { useAuthStore } from "@/store/auth.store";
import { useNotesStore } from "@/store/notes.store";
import { notificationsService } from "@/services/notifications.service";
import type { Notification } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuShortcut
} from "@/components/ui/dropdown-menu";
import { cn, getInitials, formatDate } from "@/lib/utils";
import Link from "next/link";

interface NavbarProps {
  title?: string;
}

export function Navbar({ title }: NavbarProps) {
  const { toggleSidebar, setCommandPaletteOpen, setSearchQuery } = useUIStore();
  const { user, logout } = useAuthStore();
  const { setFilter } = useNotesStore();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (user) {
      notificationsService.getNotifications().then(res => {
        setNotifications(res.data || []);
      }).catch(() => setNotifications([]));
    }
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearchChange = (v: string) => {
    setLocalSearch(v);
    setSearchQuery(v);
    setFilter({ search: v });
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="flex items-center gap-3 h-14 px-4 border-b border-border bg-background/80 backdrop-blur-sm shrink-0 sticky top-0 z-40">
      {/* Sidebar toggle (mobile) */}
      <Button variant="ghost" size="icon" onClick={toggleSidebar} className="md:hidden">
        <Menu className="w-4 h-4" />
      </Button>

      {/* Page title */}
      {title && (
        <h1 className="text-sm font-semibold text-foreground hidden sm:block">{title}</h1>
      )}

      {/* Search */}
      <div className="flex-1 max-w-md">
        <div
          className="flex items-center gap-2 h-8 px-3 rounded-lg border border-border/60 bg-muted/40 hover:bg-muted/60 transition-colors cursor-pointer"
          onClick={() => setCommandPaletteOpen(true)}
        >
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="text-xs text-muted-foreground/70 flex-1 select-none">Search notes...</span>
          <kbd className="hidden sm:flex items-center gap-0.5 text-[10px] text-muted-foreground/50 font-mono">
            <Command className="w-3 h-3" />K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-1 ml-auto">
        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="h-8 w-8"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Command Palette */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCommandPaletteOpen(true)}
          className="h-8 w-8 hidden sm:flex"
        >
          <Command className="w-4 h-4" />
        </Button>

        {/* Notifications */}
        <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 relative">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary border-2 border-background" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between py-2">
              <span>Notifications</span>
              {unreadCount > 0 && <Badge variant="default" className="text-[10px] px-1.5 py-0">{unreadCount} new</Badge>}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-64 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No notifications
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "flex gap-3 px-3 py-2.5 hover:bg-accent/50 transition-colors cursor-pointer",
                      !n.read && "bg-primary/5"
                    )}
                    onClick={() => {
                      if (!n.read) {
                        notificationsService.markAsRead(n.id);
                        setNotifications(notifications.map(notif => 
                          notif.id === n.id ? { ...notif, read: true } : notif
                        ));
                      }
                    }}
                  >
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full mt-1.5 shrink-0",
                      n.type === "success" ? "bg-emerald-500" :
                      n.type === "warning" ? "bg-amber-500" :
                      n.type === "error" ? "bg-red-500" : "bg-blue-500"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium">{n.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-1">{formatDate(n.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 gap-2 px-2 rounded-lg">
              <Avatar className="w-6 h-6">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="text-[10px]">{getInitials(user?.name || "U")}</AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium hidden sm:block max-w-[100px] truncate">{user?.name?.split(" ")[0]}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <div className="px-2.5 py-2">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
              {user?.plan === "pro" && (
                <div className="flex items-center gap-1 mt-1">
                  <Crown className="w-3 h-3 text-amber-500" />
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">Pro Plan</span>
                </div>
              )}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <UserIcon className="w-4 h-4" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="w-4 h-4" /> Settings
              <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="w-4 h-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
