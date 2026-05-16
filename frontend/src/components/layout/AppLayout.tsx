"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";
import { useNotesStore } from "@/store/notes.store";
import { useAIStore } from "@/store/ai.store";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { Toaster } from "sonner";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AppLayout({ children, title }: AppLayoutProps) {
  const { isAuthenticated, isHydrated } = useAuthStore();
  const { sidebarOpen } = useUIStore();
  const router = useRouter();

  const { fetchNotes, fetchTags } = useNotesStore();
  const { fetchUsage } = useAIStore();

  useEffect(() => {
    if (!isHydrated) return;

    if (!isAuthenticated) {
      router.replace("/login");
    } else {
      fetchNotes();
      fetchTags();
      fetchUsage();
    }
  }, [isAuthenticated, isHydrated, router, fetchNotes, fetchTags, fetchUsage]);

  if (!isHydrated || !isAuthenticated) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={title} />
        <motion.main
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 overflow-auto"
        >
          {children}
        </motion.main>
      </div>
      <CommandPalette />
      <Toaster position="bottom-right" richColors />
    </div>
  );
}
