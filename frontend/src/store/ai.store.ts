"use client";

import { create } from "zustand";
import type { AIMessage, AIUsage } from "@/types";

interface AIStore {
  isProcessing: boolean;
  currentFeature: string | null;
  messages: AIMessage[];
  usage: AIUsage;
  isChatOpen: boolean;
  promptSuggestions: string[];

  setProcessing: (processing: boolean, feature?: string) => void;
  addMessage: (message: AIMessage) => void;
  clearMessages: () => void;
  setChatOpen: (open: boolean) => void;
  incrementUsage: (tokens?: number) => void;
  setUsage: (usage: AIUsage) => void;
  fetchUsage: () => Promise<void>;
}

const DEFAULT_USAGE: AIUsage = {
  totalRequests: 0,
  requestsToday: 0,
  requestsThisMonth: 0,
  tokensUsed: 0,
  tokensLimit: 100000,
  lastUsed: new Date().toISOString(),
};

export const useAIStore = create<AIStore>()((set) => ({
  isProcessing: false,
  currentFeature: null,
  messages: [],
  usage: DEFAULT_USAGE,
  isChatOpen: false,
  promptSuggestions: [],

  setProcessing: (isProcessing, feature = undefined) =>
    set({ isProcessing, currentFeature: feature ?? null }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  clearMessages: () => set({ messages: [] }),

  setChatOpen: (isChatOpen) => set({ isChatOpen }),

  incrementUsage: (tokens = 250) =>
    set((state) => ({
      usage: {
        ...state.usage,
        totalRequests: state.usage.totalRequests + 1,
        requestsToday: state.usage.requestsToday + 1,
        requestsThisMonth: state.usage.requestsThisMonth + 1,
        tokensUsed: state.usage.tokensUsed + tokens,
        lastUsed: new Date().toISOString(),
      },
    })),

  setUsage: (usage) => set({ usage }),

  fetchUsage: async () => {
    try {
      const { aiService } = await import("@/services/ai.service");
      const res = await aiService.getUsage();
      set({ usage: res.data });
    } catch (error) {
      console.error("Failed to fetch AI usage:", error);
    }
  },
}));
