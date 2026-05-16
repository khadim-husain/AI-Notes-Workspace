"use client";

import { create } from "zustand";

interface UIStore {
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
  searchQuery: string;
  isMobile: boolean;

  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setIsMobile: (mobile: boolean) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  sidebarOpen: true,
  commandPaletteOpen: false,
  searchQuery: "",
  isMobile: false,

  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setIsMobile: (isMobile) => set({ isMobile }),
}));
